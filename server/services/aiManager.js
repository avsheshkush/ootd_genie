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
  console.warn("WARNING: No GEMINI API keys provided.");
}

const aiClients = apiKeys.map(apiKey => new GoogleGenAI({ apiKey }));
let currentClientIndex = 0;

/**
 * Executes a function with the current GoogleGenAI client.
 * If the API call fails with a rate limit (429) or quota error (usually 403 or 429),
 * it falls back to the next available API key and retries.
 * 
 * @param {Function} apiCallFn A function that takes a GoogleGenAI client and returns a Promise
 */
export const executeWithFallback = async (apiCallFn) => {
  if (aiClients.length === 0) {
    throw new Error('No API keys configured for Gemini AI.');
  }

  let attempts = 0;
  const maxAttempts = aiClients.length;

  while (attempts < maxAttempts) {
    const currentClient = aiClients[currentClientIndex];
    try {
      // Attempt the API call
      return await apiCallFn(currentClient);
    } catch (error) {
      console.warn(`[aiManager] Key at index ${currentClientIndex} failed (${error.message}). Switching to next key...`);
      currentClientIndex = (currentClientIndex + 1) % aiClients.length;
      attempts++;
      if (attempts >= maxAttempts) {
        console.error(`[aiManager] All ${maxAttempts} API keys have failed.`);
        throw error;
      }
    }
  }
};
