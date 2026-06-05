// ============================================================
//  routes/analyticsRoutes.js — Sustainability Analytics Routes
// ============================================================
'use strict';

const express = require('express');
const router  = express.Router();
const { 
  getReport, 
  saveMetrics, 
  addActivity, 
  getScore, 
  getRecommendations, 
  getLeaderboard 
} = require('../controllers/analyticsController');
const { exportPDFReport } = require('../controllers/exportController');
const { protect } = require('../middleware/authMiddleware');

router.get('/export/pdf', protect, exportPDFReport);

router.route('/report')
  .get(protect, getReport)
  .post(protect, saveMetrics);

router.post('/log', protect, addActivity);
router.get('/score', protect, getScore);
router.post('/recommendations', protect, getRecommendations);
router.get('/leaderboard', protect, getLeaderboard);

module.exports = router;
