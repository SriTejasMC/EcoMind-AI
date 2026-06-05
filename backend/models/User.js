// ============================================================
//  models/User.js — User Database Schema
// ============================================================
'use strict';

const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please add a name'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Please add an email'],
      unique: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please add a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please add a password'],
      minlength: 8,
      select: false, // Don't return password by default
    },
    avatar: {
      type: String,
      default: '',
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    ecoScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    plan: {
      type: String,
      enum: ['free', 'pro'],
      default: 'free',
    },
    goals: {
      annualCo2Target:    { type: Number, default: 2000 },
      monthlyEnergyKwh:   { type: Number, default: 250 },
      treesToPlant:       { type: Number, default: 12 },
      targetEcoScore:     { type: Number, default: 85 },
    },
    preferences: {
      theme: { type: String, enum: ['light', 'dark', 'auto'], default: 'dark' },
      accentColor: { type: String, default: 'green' },
      notifications: {
        dailyTips: { type: Boolean, default: true },
        weeklyReport: { type: Boolean, default: true },
        goalAlerts: { type: Boolean, default: true },
      },
      privacy: {
        publicProfile: { type: Boolean, default: true },
        showOnLeaderboard: { type: Boolean, default: true },
      }
    }
  },
  {
    timestamps: true,
  }
);

// ── Hash password before saving ───────────────────────────
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    next();
  }
  const salt = await bcrypt.genSalt(Number(process.env.BCRYPT_SALT_ROUNDS) || 12);
  this.password = await bcrypt.hash(this.password, salt);
});

// ── Match password method ─────────────────────────────────
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
