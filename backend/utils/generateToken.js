// ============================================================
//  utils/generateToken.js — JWT Token Helpers
// ============================================================
'use strict';

const jwt = require('jsonwebtoken');

/**
 * Sign a short-lived access token (default 7d)
 */
const generateAccessToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

/**
 * Sign a long-lived refresh token (default 30d)
 */
const generateRefreshToken = (userId) => {
  return jwt.sign(
    { id: userId },
    process.env.JWT_REFRESH_SECRET || process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '30d' }
  );
};

/**
 * Verify a token — returns payload or throws
 */
const verifyToken = (token, secret = process.env.JWT_SECRET) => {
  return jwt.verify(token, secret);
};

/**
 * Build the full auth response payload
 */
const buildAuthResponse = (user) => ({
  _id:       user._id,
  name:      user.name,
  email:     user.email,
  avatar:    user.avatar,
  ecoScore:  user.ecoScore,
  plan:      user.plan,
  createdAt: user.createdAt,
  accessToken:  generateAccessToken(user._id),
  refreshToken: generateRefreshToken(user._id),
});

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  verifyToken,
  buildAuthResponse,
};
