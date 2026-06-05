// ============================================================
//  controllers/analyticsController.js — Sustainability Logic
// ============================================================
'use strict';

const User = require('../models/User');
const { getOrCreateReport, updateMetrics, logActivity, generateInsights } = require('../services/sustainabilityService');
const { calculateEcoScore } = require('../utils/ecoScoring');

/**
 * @desc    Get current month's sustainability report
 * @route   GET /api/analytics/report
 * @access  Private
 */
const getReport = async (req, res, next) => {
  try {
    const d = new Date();
    const month = req.query.month ? parseInt(req.query.month) : d.getMonth() + 1;
    const year  = req.query.year  ? parseInt(req.query.year)  : d.getFullYear();

    const report = await getOrCreateReport(req.user.id, month, year);
    const scoring = calculateEcoScore(report);
    
    res.json({ report, scoring });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update sustainability metrics
 * @route   POST /api/analytics/report
 * @access  Private
 */
const saveMetrics = async (req, res, next) => {
  try {
    const d = new Date();
    const month = req.body.month || d.getMonth() + 1;
    const year  = req.body.year  || d.getFullYear();

    const { report, scoring } = await updateMetrics(req.user.id, month, year, req.body);
    
    res.json({ message: 'Metrics updated successfully', report, scoring });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Log a new eco activity
 * @route   POST /api/analytics/log
 * @access  Private
 */
const addActivity = async (req, res, next) => {
  try {
    const { type, description, co2SavedKg } = req.body;
    
    if (!type || !description) {
      res.status(400);
      throw new Error('Type and description are required');
    }

    const report = await logActivity(req.user.id, type, description, co2SavedKg);
    res.status(201).json({ message: 'Activity logged successfully', activity: report.activities.slice(-1)[0] });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get current eco score
 * @route   GET /api/analytics/score
 * @access  Private
 */
const getScore = async (req, res, next) => {
  try {
    // Score is cached on user object for fast retrieval
    const user = await User.findById(req.user.id).select('ecoScore goals');
    res.json({ ecoScore: user.ecoScore, targetScore: user.goals.targetEcoScore });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get AI recommendations based on current data
 * @route   POST /api/analytics/recommendations
 * @access  Private
 */
const getRecommendations = async (req, res, next) => {
  try {
    const d = new Date();
    const report = await getOrCreateReport(req.user.id, d.getMonth() + 1, d.getFullYear());
    
    const insights = await generateInsights(report);
    
    // Save to DB
    report.aiRecommendations = insights;
    await report.save();

    res.json(insights);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get top 10 users leaderboard (opt-in only)
 * @route   GET /api/analytics/leaderboard
 * @access  Private
 */
const getLeaderboard = async (req, res, next) => {
  try {
    const topUsers = await User.find({ 'preferences.privacy.showOnLeaderboard': true })
      .select('name avatar ecoScore')
      .sort('-ecoScore')
      .limit(10);
      
    // Find current user's rank
    const myRank = await User.countDocuments({
      'preferences.privacy.showOnLeaderboard': true,
      ecoScore: { $gt: req.user.ecoScore }
    }) + 1;

    res.json({ leaderboard: topUsers, myRank, myScore: req.user.ecoScore });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getReport,
  saveMetrics,
  addActivity,
  getScore,
  getRecommendations,
  getLeaderboard,
};
