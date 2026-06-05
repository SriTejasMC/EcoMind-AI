// ============================================================
//  routes/chatRoutes.js — AI Chat Routes
// ============================================================
'use strict';

const express = require('express');
const router  = express.Router();
const { sendMessage, getHistory, getSession, deleteSession, getProviders } = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');
const { chatLimiter } = require('../middleware/rateLimiter');

router.get('/providers', getProviders);

router.route('/message')
  .post(protect, chatLimiter, sendMessage);

router.route('/history')
  .get(protect, getHistory);

router.route('/history/:id')
  .get(protect, getSession)
  .delete(protect, deleteSession);

module.exports = router;
