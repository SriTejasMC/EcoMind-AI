// ============================================================
//  routes/userRoutes.js — User Profile Routes
// ============================================================
'use strict';

const express = require('express');
const router  = express.Router();
const { updateProfile, updateGoals, deleteAccount } = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

router.route('/profile')
  .put(protect, updateProfile);

router.route('/goals')
  .put(protect, updateGoals);

router.route('/account')
  .delete(protect, deleteAccount);

module.exports = router;
