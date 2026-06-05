// ============================================================
//  middleware/errorMiddleware.js — Global Error Handlers
// ============================================================
'use strict';

const logger = require('../utils/logger');

/**
 * Handle 404 Not Found
 */
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error);
};

/**
 * Global Error Handler
 */
const errorHandler = (err, req, res, next) => {
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message    = err.message;

  // If Mongoose bad ObjectId
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 404;
    message    = 'Resource not found (invalid ID)';
  }

  // If Mongoose duplicate key
  if (err.code === 11000) {
    statusCode = 400;
    message    = 'Duplicate field value entered';
  }

  // If Mongoose validation error
  if (err.name === 'ValidationError') {
    statusCode = 400;
    message    = Object.values(err.errors).map(val => val.message).join(', ');
  }

  // Log error (only 500s or in dev)
  if (statusCode >= 500 || process.env.NODE_ENV !== 'production') {
    logger.error(`${statusCode} - ${message} - ${req.originalUrl} - ${req.method} - ${req.ip}`);
    if (err.stack) logger.error(err.stack);
  }

  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack,
  });
};

module.exports = {
  notFound,
  errorHandler,
};
