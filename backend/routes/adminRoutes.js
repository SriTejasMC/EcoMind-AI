// ============================================================
//  routes/adminRoutes.js — Admin Panel Routes
// ============================================================
'use strict';

const express = require('express');
const router  = express.Router();
const { getSystemStats, getAllUsers, deleteUser } = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { adminOnly } = require('../middleware/adminMiddleware');

// All routes require authentication and admin privileges
router.use(protect, adminOnly);

router.get('/stats', getSystemStats);
router.route('/users')
  .get(getAllUsers);
router.route('/users/:id')
  .delete(deleteUser);

module.exports = router;
