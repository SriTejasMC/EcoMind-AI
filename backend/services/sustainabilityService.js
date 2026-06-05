// ============================================================
//  services/sustainabilityService.js — Logic for Analytics
// ============================================================
'use strict';

const SustainabilityReport = require('../models/SustainabilityReport');
const { calculateEcoScore, calcCO2Saved, treesEquivalent } = require('../utils/ecoScoring');
const { getOpenAIClient } = require('../config/aiProviders');
const logger = require('../utils/logger');

/**
 * Get or create a report for the given month/year
 */
const getOrCreateReport = async (userId, month, year) => {
  let report = await SustainabilityReport.findOne({ user: userId, 'period.month': month, 'period.year': year });
  
  if (!report) {
    report = await SustainabilityReport.create({
      user: userId,
      period: { month, year },
      carbonFootprint: { totalAnnual: 4000 }, // Default starting baseline
    });
  }
  return report;
};

/**
 * Update report metrics and recalculate user's global ecoScore
 */
const updateMetrics = async (userId, month, year, data) => {
  const report = await getOrCreateReport(userId, month, year);

  // Deep merge data
  if (data.carbonFootprint) Object.assign(report.carbonFootprint, data.carbonFootprint);
  if (data.energyData)      Object.assign(report.energyData, data.energyData);
  if (data.waterData)       Object.assign(report.waterData, data.waterData);
  if (data.wasteData)       Object.assign(report.wasteData, data.wasteData);
  if (data.dietData)        Object.assign(report.dietData, data.dietData);
  if (data.transportData)   Object.assign(report.transportData, data.transportData);

  // Recalculate carbon total if parts are provided
  const cf = report.carbonFootprint;
  if (cf.transport || cf.energy || cf.food || cf.consumption) {
    cf.totalAnnual = (cf.transport || 0) + (cf.energy || 0) + (cf.food || 0) + (cf.consumption || 0);
  }

  await report.save();

  // Update User's global ecoScore
  const scoring = calculateEcoScore(report);
  const User = require('../models/User'); // lazy load to avoid circular deps
  await User.findByIdAndUpdate(userId, { ecoScore: scoring.score });

  return { report, scoring };
};

/**
 * Log a specific eco-friendly activity
 */
const logActivity = async (userId, activityType, description, co2SavedKg = 0) => {
  const d = new Date();
  const report = await getOrCreateReport(userId, d.getMonth() + 1, d.getFullYear());

  report.activities.push({
    type: activityType,
    description,
    co2SavedKg,
    date: new Date()
  });

  // Automatically adjust footprint based on saved CO2
  if (co2SavedKg > 0 && report.carbonFootprint.totalAnnual > 0) {
    report.carbonFootprint.totalAnnual -= co2SavedKg;
  }

  await report.save();
  return report;
};

/**
 * Generate AI-powered insights based on current report data
 */
const generateInsights = async (report) => {
  try {
    // If we have an OpenAI key, use it for real insights
    if (process.env.OPENAI_API_KEY) {
      const openai = getOpenAIClient();
      const prompt = `Analyze this user's sustainability data and provide 3 actionable recommendations to reduce their carbon footprint.
      Data: 
      - Carbon: ${report.carbonFootprint.totalAnnual} kg/yr
      - Energy: ${report.energyData.monthlyKWh} kWh/mo
      - Waste: ${report.wasteData.monthlyLandfillKg} kg landfill/mo
      - Diet: ${report.dietData.plantBasedMealsPerWeek} plant-based meals/wk
      
      Return as JSON array of objects with keys: category (string), insight (string), potentialCo2Savings (number).`;

      const response = await openai.chat.completions.create({
        model: process.env.OPENAI_MODEL || 'gpt-4o',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: "json_object" }
      });
      
      const parsed = JSON.parse(response.choices[0].message.content);
      return parsed.recommendations || parsed;
    } 
    
    // Mock insights
    return [
      { category: 'energy', insight: `Reduce your ${report.energyData.monthlyKWh} kWh usage by installing smart plugs.`, potentialCo2Savings: 120 },
      { category: 'diet', insight: 'Add 2 more plant-based meals per week.', potentialCo2Savings: 250 },
      { category: 'waste', insight: 'Start composting to reduce landfill waste by 30%.', potentialCo2Savings: 50 },
    ];
  } catch (error) {
    logger.error('Failed to generate insights:', error);
    return [];
  }
};

module.exports = {
  getOrCreateReport,
  updateMetrics,
  logActivity,
  generateInsights,
};
