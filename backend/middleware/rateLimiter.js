// ============================================================
//  middleware/rateLimiter.js — Express Rate Limiting
// ============================================================
'use strict';

const rateLimit = require('express-rate-limit');

/**
 * Global rate limiter for all /api routes
 */
const globalLimiter = rateLimit({
  windowMs: process.env.RATE_LIMIT_WINDOW_MS || 15 * 60 * 1000, // 15 mins default
  limit: process.env.RATE_LIMIT_MAX_REQUESTS || 100, // Limit each IP to 100 requests per windowMs
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Too many requests from this IP, please try again later.' },
});

/**
 * Stricter rate limiter for auth endpoints (login/signup)
 */
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 mins
  limit: 10, // Limit each IP to 10 auth requests per windowMs
  message: { message: 'Too many authentication attempts, please try again after 15 minutes.' },
});

/**
 * Rate limiter for AI Chat endpoint (cost control)
 */
const chatLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  limit: process.env.CHAT_RATE_LIMIT_MAX || 30, // Limit each IP to 30 chat messages per hour
  message: { message: 'You have reached your AI chat limit for this hour.' },
});

module.exports = {
  globalLimiter,
  authLimiter,
  chatLimiter,
};
