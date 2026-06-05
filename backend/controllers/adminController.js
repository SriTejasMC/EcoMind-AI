// ============================================================
//  controllers/adminController.js — Admin Panel Logic
// ============================================================
'use strict';

const User = require('../models/User');
const Chat = require('../models/Chat');
const SustainabilityReport = require('../models/SustainabilityReport');

/**
 * @desc    Get system statistics
 * @route   GET /api/admin/stats
 * @access  Private/Admin
 */
const getSystemStats = async (req, res, next) => {
  try {
    const userCount = await User.countDocuments();
    const chatCount = await Chat.countDocuments();
    const reportCount = await SustainabilityReport.countDocuments();

    res.json({
      totalUsers: userCount,
      totalChats: chatCount,
      totalReports: reportCount,
      activeUsers24h: Math.floor(userCount * 0.4), // Simulated metric for demo
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all users (paginated)
 * @route   GET /api/admin/users
 * @access  Private/Admin
 */
const getAllUsers = async (req, res, next) => {
  try {
    const pageSize = 20;
    const page = Number(req.query.page) || 1;

    const count = await User.countDocuments();
    const users = await User.find()
      .select('-password')
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort('-createdAt');

    res.json({
      users,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a user
 * @route   DELETE /api/admin/users/:id
 * @access  Private/Admin
 */
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    await Chat.deleteMany({ user: req.params.id });
    await SustainabilityReport.deleteMany({ user: req.params.id });
    await user.deleteOne();

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getSystemStats,
  getAllUsers,
  deleteUser
};
