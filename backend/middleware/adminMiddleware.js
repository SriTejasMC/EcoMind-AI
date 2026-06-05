// ============================================================
//  middleware/adminMiddleware.js — Admin Authorization
// ============================================================
'use strict';

/**
 * Middleware to check if the authenticated user has the 'admin' role.
 * Must be used AFTER the `protect` auth middleware.
 */
const adminOnly = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    throw new Error('Not authorized as an administrator');
  }
};

module.exports = { adminOnly };
