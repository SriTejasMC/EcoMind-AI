// ============================================================
//  controllers/userController.js — User Profile Logic
// ============================================================
'use strict';

const User = require('../models/User');

/**
 * @desc    Update user profile
 * @route   PUT /api/users/profile
 * @access  Private
 */
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.avatar = req.body.avatar || user.avatar;
    
    if (req.body.preferences) {
      user.preferences = { ...user.preferences, ...req.body.preferences };
    }

    if (req.body.password) {
      user.password = req.body.password;
    }

    const updatedUser = await user.save();

    res.json({
      _id: updatedUser._id,
      name: updatedUser.name,
      email: updatedUser.email,
      avatar: updatedUser.avatar,
      preferences: updatedUser.preferences,
      ecoScore: updatedUser.ecoScore,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update sustainability goals
 * @route   PUT /api/users/goals
 * @access  Private
 */
const updateGoals = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    user.goals = { ...user.goals, ...req.body };
    const updatedUser = await user.save();

    res.json(updatedUser.goals);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete user account
 * @route   DELETE /api/users/account
 * @access  Private
 */
const deleteAccount = async (req, res, next) => {
  try {
    const user = await User.findById(req.user.id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }

    // Optional: Delete associated chats and reports here
    const Chat = require('../models/Chat');
    const Report = require('../models/SustainabilityReport');
    await Chat.deleteMany({ user: req.user.id });
    await Report.deleteMany({ user: req.user.id });

    await user.deleteOne();
    res.json({ message: 'User account removed' });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  updateProfile,
  updateGoals,
  deleteAccount,
};
