import { 
  executeWithFallback, 
  isTransientError, 
  extractErrorStatus, 
  calculateBackoff,
  AiManagerError,
  getCurrentKeyIndex,
  setCurrentKeyIndex
} from './services/aiManager.js';
import dotenv from 'dotenv';
dotenv.config();

// Helper to simulate Google GenAI ApiError
class MockApiError extends Error {
  constructor(status, message) {
    super(message || `API Error with status ${status}`);
    this.name = 'ApiError';
    this.status = status;
  }
}

// Colors for console test output
const green = (t) => `\x1b[32m${t}\x1b[0m`;
const red = (t) => `\x1b[31m${t}\x1b[0m`;
const cyan = (t) => `\x1b[36m${t}\x1b[0m`;

let allPassed = true;

const assert = (condition, testName, details = '') => {
  if (condition) {
    console.log(`  ${green('✔ PASS')}: ${testName}`);
  } else {
    console.error(`  ${red('✖ FAIL')}: ${testName} ${details ? `(${details})` : ''}`);
    allPassed = false;
  }
};

async function runTestSuite() {
  console.log(cyan('\n========================================'));
  console.log(cyan('  OOTD GENIE - AI MANAGER TEST SUITE'));
  console.log(cyan('========================================\n'));

  // -------------------------------------------------------------
  // TEST 1: 503 → retries with exponential backoff
  // -------------------------------------------------------------
  console.log(cyan('[TEST 1] 503 → Retries with exponential backoff'));
  {
    const recordedDelays = [];
    let attempts = 0;

    const mockSleep = async (ms) => {
      recordedDelays.push(ms);
      // Don't actually wait full seconds in unit test
      return Promise.resolve();
    };

    const result = await executeWithFallback(
      async (client, model) => {
        attempts++;
        if (attempts === 1) {
          throw new MockApiError(503, 'This model is currently experiencing high demand.');
        }
        return { success: true, model };
      },
      {
        primaryModel: 'test-model',
        fallbackModels: [],
        maxRetriesPerModel: 2,
        initialDelayMs: 2000,
        maxDelayMs: 8000,
        sleepFn: mockSleep
      }
    );

    assert(attempts === 2, 'Made exactly 2 attempts (1 initial + 1 retry)');
    assert(result.success === true, 'Request succeeded on retry');
    assert(recordedDelays.length === 1, 'Exactly one backoff delay recorded');
    assert(
      recordedDelays[0] >= 2000 && recordedDelays[0] <= 2600, 
      `Backoff delay includes exponential base and jitter (~2000-2500ms): got ${recordedDelays[0]}ms`
    );
  }

  // -------------------------------------------------------------
  // TEST 2: 503 repeatedly → eventually switches to fallback model
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 2] 503 repeatedly → Switches to fallback model'));
  {
    const modelsCalled = [];
    const mockSleep = async () => Promise.resolve();

    const result = await executeWithFallback(
      async (client, model) => {
        modelsCalled.push(model);
        if (model === 'primary-model') {
          throw new MockApiError(503, 'Primary model overloaded');
        }
        return { success: true, answeredBy: model };
      },
      {
        primaryModel: 'primary-model',
        fallbackModels: ['fallback-model-1', 'fallback-model-2'],
        maxRetriesPerModel: 2, // 1 initial + 2 retries = 3 attempts on primary
        sleepFn: mockSleep
      }
    );

    assert(
      modelsCalled.filter(m => m === 'primary-model').length === 3,
      'Primary model was retried up to maxRetriesPerModel (3 attempts)'
    );
    assert(modelsCalled.includes('fallback-model-1'), 'Switched to fallback-model-1');
    assert(result.answeredBy === 'fallback-model-1', 'Result returned from fallback model');
  }

  // -------------------------------------------------------------
  // TEST 3: 401/403 → does not perform unnecessary transient retries
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 3] 401/403 → Does not perform unnecessary transient retries'));
  {
    const delays = [];
    let attempts = 0;
    const mockSleep = async (ms) => delays.push(ms);

    let thrownError = null;
    try {
      await executeWithFallback(
        async () => {
          attempts++;
          throw new MockApiError(401, 'API key not valid.');
        },
        {
          primaryModel: 'test-model',
          fallbackModels: [],
          maxRetriesPerModel: 3,
          sleepFn: mockSleep
        }
      );
    } catch (e) {
      thrownError = e;
    }

    assert(thrownError !== null, 'Operation threw error as expected');
    assert(delays.length === 0, `Zero backoff delays executed for 401: got ${delays.length}`);
    assert(!isTransientError(new MockApiError(401)), 'isTransientError(401) is false');
    assert(!isTransientError(new MockApiError(403)), 'isTransientError(403) is false');
  }

  // -------------------------------------------------------------
  // TEST 4: 429 → uses retry/backoff behaviour
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 4] 429 → Uses retry/backoff behaviour'));
  {
    const delays = [];
    let attempts = 0;
    const mockSleep = async (ms) => delays.push(ms);

    const result = await executeWithFallback(
      async (client, model) => {
        attempts++;
        if (attempts === 1) {
          throw new MockApiError(429, 'Resource has been exhausted (rate limit)');
        }
        return { quotaSuccess: true };
      },
      {
        primaryModel: 'test-model',
        fallbackModels: [],
        maxRetriesPerModel: 2,
        initialDelayMs: 2000,
        sleepFn: mockSleep
      }
    );

    assert(isTransientError(new MockApiError(429)), 'isTransientError(429) is true');
    assert(attempts === 2, 'Retried after 429');
    assert(delays.length === 1, 'Backoff delay was executed for 429');
    assert(result.quotaSuccess === true, 'Succeeded on retry after 429');
  }

  // -------------------------------------------------------------
  // TEST 5: Primary model succeeds → no unnecessary fallback calls
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 5] Primary model succeeds → No unnecessary fallback calls'));
  {
    const modelsCalled = [];
    const delays = [];
    const mockSleep = async (ms) => delays.push(ms);

    const result = await executeWithFallback(
      async (client, model) => {
        modelsCalled.push(model);
        return { data: 'primary_ok' };
      },
      {
        primaryModel: 'primary-3.6-flash',
        fallbackModels: ['fallback-3.5-flash-lite', 'fallback-3.1-flash-lite'],
        sleepFn: mockSleep
      }
    );

    assert(modelsCalled.length === 1, 'Only 1 model call was made');
    assert(modelsCalled[0] === 'primary-3.6-flash', 'Only primary model was called');
    assert(delays.length === 0, 'No delay was introduced');
    assert(result.data === 'primary_ok', 'Returned primary model result');
  }

  // -------------------------------------------------------------
  // TEST 6: Fallback model succeeds → existing outfit response parsing still works
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 6] Fallback model succeeds → Existing outfit response parsing works'));
  {
    const mockSleep = async () => Promise.resolve();

    // Simulate primary failing and fallback returning markdown-wrapped JSON response
    const rawAiResponse = await executeWithFallback(
      async (client, model) => {
        if (model === 'primary-model') {
          throw new MockApiError(503, 'Unavailable');
        }
        return {
          text: '```json\n{\n  "selections": [\n    {\n      "selected_candidate_index": 1,\n      "styling_rationale": "A stylish layered look ideal for crisp weather."\n    }\n  ]\n}\n```'
        };
      },
      {
        primaryModel: 'primary-model',
        fallbackModels: ['gemini-3.5-flash-lite'],
        maxRetriesPerModel: 1,
        sleepFn: mockSleep
      }
    );

    // Test the parsing logic used in geminiService
    let cleaned = (rawAiResponse.text || '').replace(/^```(json)?\s*/i, '').replace(/```\s*$/i, '').trim();
    const parsed = JSON.parse(cleaned);

    assert(Array.isArray(parsed.selections), 'Response parsed into array of selections');
    assert(parsed.selections[0].selected_candidate_index === 1, 'Selection index is 1');
    assert(
      typeof parsed.selections[0].styling_rationale === 'string',
      'Styling rationale is preserved as string'
    );
  }

  // -------------------------------------------------------------
  // TEST 7: All models fail → clean user-facing error
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 7] All models fail → Clean user-facing error'));
  {
    const mockSleep = async () => Promise.resolve();
    let caughtError = null;

    try {
      await executeWithFallback(
        async (client, model) => {
          throw new MockApiError(503, '{"error":{"code":503,"message":"High demand","status":"UNAVAILABLE"}}');
        },
        {
          primaryModel: 'model-a',
          fallbackModels: ['model-b', 'model-c'],
          maxRetriesPerModel: 1,
          sleepFn: mockSleep
        }
      );
    } catch (err) {
      caughtError = err;
    }

    assert(caughtError instanceof AiManagerError, 'Error is instance of AiManagerError');
    assert(caughtError.status === 503, 'Error status is 503');
    assert(
      caughtError.message === 'Outfit generation is temporarily unavailable. Please try again in a moment.',
      `Clean user-facing message returned: "${caughtError?.message}"`
    );
    assert(
      !caughtError.message.includes('{') && !caughtError.message.includes('code') && !caughtError.message.includes('stack'),
      'Clean message does not contain raw JSON or internal stack traces'
    );
  }

  // -------------------------------------------------------------
  // TEST 8: No API keys or secret values appear in logs
  // -------------------------------------------------------------
  console.log(cyan('\n[TEST 8] Security: No API keys or secret values appear in logs'));
  {
    const capturedLogs = [];
    const originalLog = console.log;
    const originalWarn = console.warn;
    const originalError = console.error;

    console.log = (...args) => capturedLogs.push(args.join(' '));
    console.warn = (...args) => capturedLogs.push(args.join(' '));
    console.error = (...args) => capturedLogs.push(args.join(' '));

    const mockSecretKey = 'AIzaSyFakeSecretKeyTesting1234567890';
    const mockSleep = async () => Promise.resolve();

    try {
      await executeWithFallback(
        async (client, model) => {
          if (model === 'model-p') {
            throw new MockApiError(503, 'Capacity exhausted');
          }
          return { done: true };
        },
        {
          primaryModel: 'model-p',
          fallbackModels: ['model-f'],
          maxRetriesPerModel: 1,
          sleepFn: mockSleep
        }
      );
    } catch (_) {}

    // Restore consoles
    console.log = originalLog;
    console.warn = originalWarn;
    console.error = originalError;

    // Check all configured API keys and our dummy secret
    const allEnvKeys = (process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '').split(',').map(k => k.trim()).filter(Boolean);
    const keysToCheck = [...allEnvKeys, mockSecretKey];

    let leakFound = false;
    let leakedKeySample = '';

    for (const logLine of capturedLogs) {
      for (const key of keysToCheck) {
        if (key.length >= 10 && logLine.includes(key)) {
          leakFound = true;
          leakedKeySample = key.slice(0, 4) + '...';
        }
      }
    }

    assert(!leakFound, 'Zero API keys or secrets leaked in logs');
    assert(
      capturedLogs.some(l => l.includes('KeyIndex=')),
      'Logged only safe key indices (e.g., KeyIndex=0)'
    );
  }

  // -------------------------------------------------------------
  // SUMMARY
  // -------------------------------------------------------------
  console.log(cyan('\n========================================'));
  if (allPassed) {
    console.log(green('  ALL 8 TESTS PASSED SUCCESSFULLY!'));
  } else {
    console.error(red('  SOME TESTS FAILED!'));
    process.exit(1);
  }
  console.log(cyan('========================================\n'));
}

runTestSuite();
