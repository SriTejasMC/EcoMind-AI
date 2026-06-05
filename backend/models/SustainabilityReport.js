// ============================================================
//  models/SustainabilityReport.js — Analytics Schema
// ============================================================
'use strict';

const mongoose = require('mongoose');

const sustainabilitySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    period: {
      month: { type: Number, required: true }, // 1-12
      year:  { type: Number, required: true }, // e.g. 2025
    },
    carbonFootprint: {
      totalAnnual: { type: Number, default: 0 }, // kg
      transport:   { type: Number, default: 0 },
      energy:      { type: Number, default: 0 },
      food:        { type: Number, default: 0 },
      consumption: { type: Number, default: 0 },
    },
    energyData: {
      monthlyKWh:     { type: Number, default: 0 },
      renewableKWh:   { type: Number, default: 0 },
      solarGenerated: { type: Number, default: 0 },
    },
    waterData: {
      dailyLiters: { type: Number, default: 0 },
    },
    wasteData: {
      monthlyLandfillKg: { type: Number, default: 0 },
      monthlyRecycledKg: { type: Number, default: 0 },
      monthlyCompostKg:  { type: Number, default: 0 },
    },
    dietData: {
      plantBasedMealsPerWeek: { type: Number, default: 0 },
    },
    transportData: {
      activeTransportDaysPerWeek: { type: Number, default: 0 },
      publicTransitMiles: { type: Number, default: 0 },
      flightMiles: { type: Number, default: 0 },
    },
    activities: [{
      type: { type: String, enum: ['transport', 'energy', 'offset', 'diet', 'waste', 'water'] },
      description: String,
      co2SavedKg: Number,
      date: { type: Date, default: Date.now }
    }],
    aiRecommendations: [{
      category: String,
      insight: String,
      potentialCo2Savings: Number,
      isCompleted: { type: Boolean, default: false }
    }]
  },
  {
    timestamps: true,
  }
);

// Compound index to ensure 1 report per user per month
sustainabilitySchema.index({ user: 1, 'period.year': 1, 'period.month': 1 }, { unique: true });

module.exports = mongoose.model('SustainabilityReport', sustainabilitySchema);
