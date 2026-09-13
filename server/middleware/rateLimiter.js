import rateLimit from 'express-rate-limit';

/**
 * Strict rate limiter for AI-cost-generating endpoints.
 * POST /api/clothes/upload  — calls Gemini Vision
 * POST /api/outfits/generate — calls Gemini Stylist
 *
 * 20 requests per 15 minutes per authenticated user (keyed by IP as fallback).
 * Returns a structured JSON error consistent with the rest of the API.
 */
export const aiRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10000,                // max 10000 (temporarily paused for testing, was 20)
  standardHeaders: true,     // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please wait a few minutes before trying again.',
    },
  },
  handler: (req, res, next, options) => {
    res.status(429).json(options.message);
  },
});

/**
 * Lighter limiter for general API endpoints (non-AI).
 * 200 requests per 15 minutes per IP.
 */
export const generalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10000,                // max 10000 (temporarily paused for testing, was 200)
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    error: {
      code: 'RATE_LIMIT_EXCEEDED',
      message: 'Too many requests. Please slow down.',
    },
  },
  handler: (req, res, next, options) => {
    res.status(429).json(options.message);
  },
});
