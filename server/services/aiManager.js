import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
dotenv.config();

// Parse keys from GEMINI_API_KEYS (comma separated) or fallback to GEMINI_API_KEY
const getApiKeys = () => {
  const keysStr = process.env.GEMINI_API_KEYS || process.env.GEMINI_API_KEY || '';
  return keysStr.split(',').map(k => k.trim()).filter(k => k.length > 0);
};

const apiKeys = getApiKeys();

if (apiKeys.length === 0) {
  console.warn('[aiManager] WARNING: No GEMINI API keys provided.');
}

// Client pool for configured keys
const aiClients = apiKeys.map(apiKey => new GoogleGenAI({ apiKey }));
let currentClientIndex = 0;

/**
 * Custom clean error for AI service failures.
 * Ensures internal details, stack traces, and API keys are not exposed to clients.
 */
export class AiManagerError extends Error {
  constructor(message = 'Outfit generation is temporarily unavailable. Please try again in a moment.', options = {}) {
    super(message);
    this.name = 'AiManagerError';
    this.status = options.status || 503;
    this.isAiUnavailable = true;
    this.model = options.model;
    this.attempts = options.attempts;
    // Internal cause kept for backend diagnostics if needed, never serialized to frontend
    this.cause = options.cause;
  }
}

/**
 * Robustly extract HTTP status code from SDK errors, responses, or JSON messages.
 * 
 * @param {Error|any} error 
 * @returns {number|null}
 */
export const extractErrorStatus = (error) => {
  if (!error) return null;

  if (typeof error.status === 'number') return error.status;
  if (typeof error.statusCode === 'number') return error.statusCode;
  if (typeof error.response?.status === 'number') return error.response.status;
  if (typeof error.code === 'number') return error.code;

  // Inspect JSON error message emitted by @google/genai ApiError
  if (typeof error.message === 'string' && error.message.includes('{')) {
    try {
      const jsonStart = error.message.indexOf('{');
      const jsonEnd = error.message.lastIndexOf('}');
      if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
        const parsed = JSON.parse(error.message.slice(jsonStart, jsonEnd + 1));
        const code = parsed?.error?.code || parsed?.code;
        if (typeof code === 'number') return code;
      }
    } catch (_) {
      // Ignore JSON parse errors on message
    }
  }

  // Regex fallback for HTTP error status in error message (e.g., "503 UNAVAILABLE")
  if (typeof error.message === 'string') {
    const match = error.message.match(/\b(400|401|403|404|408|429|500|502|503|504)\b/);
    if (match) return parseInt(match[1], 10);
  }

  return null;
};

/**
 * Determines whether an error is transient and should be retried.
 * 
 * Transient errors include:
 * - HTTP 503 (Unavailable / high demand)
 * - HTTP 429 (Too Many Requests / Rate limit)
 * - HTTP 408 (Request Timeout)
 * - HTTP 500, 502, 504 (Server errors / gateway timeouts)
 * - Network timeouts / socket resets (ECONNRESET, ETIMEDOUT, UND_ERR_CONNECT_TIMEOUT, etc.)
 * 
 * Non-transient errors (NOT retried with backoff):
 * - HTTP 401, 403 (Authentication / authorization / invalid key)
 * - HTTP 400, 404 (Invalid request / model not found)
 * 
 * @param {Error|any} error 
 * @returns {boolean}
 */
export const isTransientError = (error) => {
  const status = extractErrorStatus(error);

  if (status !== null) {
    if ([503, 429, 408, 500, 502, 504].includes(status)) {
      return true;
    }
    if ([400, 401, 403, 404].includes(status)) {
      return false;
    }
  }

  // Node.js socket / network error codes
  const code = error?.code || error?.cause?.code;
  const transientNetworkCodes = [
    'ECONNRESET',
    'ETIMEDOUT',
    'ECONNREFUSED',
    'EAI_AGAIN',
    'ENOTFOUND',
    'UND_ERR_CONNECT_TIMEOUT',
    'EHOSTUNREACH',
    'EPIPE'
  ];
  if (code && transientNetworkCodes.includes(code)) {
    return true;
  }

  if (error?.name === 'AbortError' || error?.name === 'TimeoutError') {
    return true;
  }

  // Textual indicators of transient capacity/network issues
  if (typeof error?.message === 'string') {
    const msg = error.message.toLowerCase();
    if (
      msg.includes('high demand') ||
      msg.includes('temporarily unavailable') ||
      msg.includes('resource exhausted') ||
      msg.includes('deadline exceeded') ||
      msg.includes('fetch failed') ||
      msg.includes('network error')
    ) {
      return true;
    }
  }

  return false;
};

/**
 * Calculates exponential backoff with random jitter.
 * 
 * Example with initialDelayMs=2000:
 * attempt 1 -> ~2.0s - 2.5s
 * attempt 2 -> ~4.0s - 4.5s
 * attempt 3 -> ~8.0s (capped at maxDelayMs)
 * 
 * @param {number} attempt 1-indexed attempt number
 * @param {number} initialDelayMs base delay
 * @param {number} maxDelayMs ceiling for delay
 * @returns {number} delay in milliseconds
 */
export const calculateBackoff = (attempt, initialDelayMs = 2000, maxDelayMs = 8000) => {
  const exponential = initialDelayMs * Math.pow(2, attempt - 1);
  const jitter = Math.floor(Math.random() * 500); // 0 to 500ms random jitter
  return Math.min(exponential + jitter, maxDelayMs);
};

const defaultSleep = (ms) => new Promise(resolve => setTimeout(resolve, ms));

/**
 * Parses comma-separated fallback model list.
 * 
 * @param {string} envVal 
 * @param {string[]} defaults 
 * @returns {string[]}
 */
const parseModelList = (envVal, defaults = []) => {
  if (!envVal || typeof envVal !== 'string') return defaults;
  const list = envVal.split(',').map(m => m.trim()).filter(Boolean);
  return list.length > 0 ? list : defaults;
};

/**
 * Executes an AI operation with intelligent exponential backoff, key rotation,
 * and seamless fallback across approved Gemini models.
 * 
 * @param {Function} apiCallFn Function receiving (aiClient, currentModel) returning Promise
 * @param {Object} [options]
 * @param {string} [options.primaryModel] Primary model to try first
 * @param {string[]} [options.fallbackModels] Secondary approved fallback models
 * @param {number} [options.maxRetriesPerModel=2] Max transient retries per model
 * @param {number} [options.initialDelayMs=2000] Initial backoff delay in ms
 * @param {number} [options.maxDelayMs=8000] Max backoff delay ceiling in ms
 * @param {string} [options.modelType='stylist'] Default model type ('stylist' or 'vision')
 * @param {Function} [options.sleepFn] Custom delay function (useful for unit tests)
 * @returns {Promise<any>} Result of apiCallFn
 */
export const executeWithFallback = async (apiCallFn, options = {}) => {
  if (aiClients.length === 0) {
    throw new AiManagerError('No API keys configured for Gemini AI.', { status: 500 });
  }

  const modelType = options.modelType || 'stylist';

  // Determine primary model
  const primaryModel = options.primaryModel || (
    modelType === 'vision'
      ? (process.env.GEMINI_VISION_MODEL || 'gemini-3.6-flash')
      : (process.env.GEMINI_STYLIST_MODEL || 'gemini-3.6-flash')
  );

  // Determine fallback models
  const defaultFallbacks = ['gemini-3.5-flash-lite', 'gemini-3.1-flash-lite'];
  const envFallbacks = modelType === 'vision'
    ? (process.env.GEMINI_VISION_FALLBACK_MODELS || process.env.GEMINI_FALLBACK_MODELS)
    : (process.env.GEMINI_STYLIST_FALLBACK_MODELS || process.env.GEMINI_FALLBACK_MODELS);

  const fallbackModels = options.fallbackModels !== undefined
    ? options.fallbackModels
    : parseModelList(envFallbacks, defaultFallbacks);

  // Filter out duplicates and ensure primaryModel is first
  const modelsToTry = [primaryModel, ...fallbackModels.filter(m => m !== primaryModel)];

  const maxRetriesPerModel = options.maxRetriesPerModel !== undefined
    ? options.maxRetriesPerModel
    : parseInt(process.env.AI_MAX_RETRIES_PER_MODEL || '2', 10);

  const initialDelayMs = options.initialDelayMs !== undefined
    ? options.initialDelayMs
    : parseInt(process.env.AI_INITIAL_DELAY_MS || '2000', 10);

  const maxDelayMs = options.maxDelayMs !== undefined
    ? options.maxDelayMs
    : parseInt(process.env.AI_MAX_DELAY_MS || '8000', 10);

  const sleep = options.sleepFn || defaultSleep;

  let lastError = null;
  let lastStatus = null;

  for (let modelIndex = 0; modelIndex < modelsToTry.length; modelIndex++) {
    const currentModel = modelsToTry[modelIndex];
    const isPrimary = modelIndex === 0;

    if (!isPrimary) {
      console.log(`[aiManager] Switching to FALLBACK_MODEL: ${currentModel}`);
    }

    let modelAttempt = 0;
    const maxAttemptsForModel = maxRetriesPerModel + 1;

    while (modelAttempt < maxAttemptsForModel) {
      modelAttempt++;
      const currentClient = aiClients[currentClientIndex];

      try {
        const result = await apiCallFn(currentClient, currentModel);

        if (!isPrimary) {
          console.log(`[aiManager] Fallback succeeded with model=${currentModel}`);
        }

        return result;
      } catch (error) {
        lastError = error;
        const status = extractErrorStatus(error);
        lastStatus = status;
        const retryable = isTransientError(error);

        console.warn(
          `[aiManager] Model=${currentModel} KeyIndex=${currentClientIndex} attempt=${modelAttempt} → ${status || error.message} (retryable: ${retryable})`
        );

        // Handle authentication / permission errors (401 / 403)
        // These are NOT transient capacity errors.
        if (status === 401 || status === 403) {
          if (aiClients.length > 1) {
            console.warn(`[aiManager] KeyIndex=${currentClientIndex} encountered auth error (${status}). Rotating to next key without delay...`);
            currentClientIndex = (currentClientIndex + 1) % aiClients.length;
          }
          // Do not perform transient backoff retries for 401/403
          break;
        }

        // Handle non-retryable client errors (e.g. 400 bad request, 404 model not found)
        if (!retryable) {
          console.warn(`[aiManager] Non-retryable error on model=${currentModel}: ${status || error.message}`);
          break;
        }

        // If transient (503 / 429 / 5xx / timeout):
        if (modelAttempt < maxAttemptsForModel) {
          const delayMs = calculateBackoff(modelAttempt, initialDelayMs, maxDelayMs);
          console.log(`[aiManager] Retrying in ${(delayMs / 1000).toFixed(1)}s`);
          await sleep(delayMs);

          // For 429 (rate limit/quota), rotating key after backoff can be beneficial
          if (status === 429 && aiClients.length > 1) {
            currentClientIndex = (currentClientIndex + 1) % aiClients.length;
          }
        }
      }
    }

    if (isPrimary) {
      console.warn(`[aiManager] Primary model unavailable (${currentModel} exhausted ${modelAttempt} attempts, last status: ${lastStatus})`);
    } else {
      console.warn(`[aiManager] Fallback model ${currentModel} unavailable (exhausted ${modelAttempt} attempts, last status: ${lastStatus})`);
    }
  }

  // All models and retries have failed
  const finalReason = lastStatus ? `${lastStatus} UNAVAILABLE` : (lastError?.message || 'Unknown error');
  console.error(`[aiManager] All models failed. Final failure reason: ${finalReason}`);

  // Return clean application error with no raw SDK JSON, API keys, or stack traces
  throw new AiManagerError('Outfit generation is temporarily unavailable. Please try again in a moment.', {
    status: 503,
    cause: lastError,
    attempts: modelsToTry.length
  });
};

/**
 * Returns the currently active client index for diagnostics/tests.
 */
export const getCurrentKeyIndex = () => currentClientIndex;

/**
 * Sets current key index (primarily for test isolation).
 */
export const setCurrentKeyIndex = (idx) => {
  if (aiClients.length > 0) {
    currentClientIndex = idx % aiClients.length;
  }
};
