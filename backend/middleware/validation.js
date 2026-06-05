// ============================================================
//  middleware/validation.js — Input Validation using express-validator
// ============================================================
'use strict';

const { body, validationResult } = require('express-validator');

const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    res.status(400);
    throw new Error(errors.array().map(e => e.msg).join(', '));
  }
  next();
};

const validateSignup = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  handleValidationErrors
];

const validateLogin = [
  body('email').isEmail().withMessage('Please include a valid email'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors
];

const validateChatMessage = [
  body('message').trim().notEmpty().withMessage('Message cannot be empty'),
  handleValidationErrors
];

module.exports = {
  validateSignup,
  validateLogin,
  validateChatMessage
};
