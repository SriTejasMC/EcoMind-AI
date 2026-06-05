// ============================================================
//  utils/ecoScoring.js — Sustainability Scoring Algorithm
// ============================================================
'use strict';

/**
 * Category weights (must sum to 1.0)
 */
const WEIGHTS = {
  carbon:    0.35,   // Transportation + energy emissions
  energy:    0.20,   // Home energy consumption
  water:     0.15,   // Water usage
  waste:     0.15,   // Recycling & waste
  diet:      0.10,   // Food choices
  transport: 0.05,   // Active transport (cycling/walking)
};

/**
 * Benchmark values (global average baselines)
 */
const BENCHMARKS = {
  carbon:    { excellent: 1000, good: 2000, average: 4000, poor: 7000 },   // kg CO2/year
  energy:    { excellent: 150,  good: 250,  average: 400,  poor: 700  },   // kWh/month
  water:     { excellent: 80,   good: 120,  average: 180,  poor: 300  },   // L/day
  waste:     { excellent: 10,   good: 20,   average: 40,   poor: 80   },   // kg/month (landfill)
  diet:      { score: null },  // handled separately
  transport: { score: null },  // handled separately
};

/**
 * Score a single metric on a 0–100 scale (lower usage → higher score)
 * @param {number} value      - User's actual value
 * @param {object} benchmark  - { excellent, good, average, poor } thresholds
 * @returns {number} 0–100
 */
const scoreMetric = (value, benchmark) => {
  if (value === null || value === undefined) return 50; // default if unknown

  const { excellent, good, average, poor } = benchmark;

  if (value <= excellent) return Math.round(90 + (excellent - value) / excellent * 10);
  if (value <= good)      return Math.round(75 + (good - value) / (good - excellent) * 15);
  if (value <= average)   return Math.round(55 + (average - value) / (average - good) * 20);
  if (value <= poor)      return Math.round(25 + (poor - value) / (poor - average) * 30);
  return Math.max(0, Math.round(25 * (1 - (value - poor) / poor)));
};

/**
 * Score diet on a 0–100 scale
 * Based on meals per week that are plant-based
 */
const scoreDiet = (plantBasedMealsPerWeek = 7) => {
  const pct = Math.min(plantBasedMealsPerWeek / 21, 1); // 21 meals/week max
  return Math.round(30 + pct * 70);
};

/**
 * Score transport based on active-transport days per week
 */
const scoreTransport = (activeTransportDaysPerWeek = 3) => {
  return Math.round(20 + (activeTransportDaysPerWeek / 7) * 80);
};

/**
 * Calculate overall eco score from a report object
 * @param {object} report - SustainabilityReport document or plain object
 * @returns {{ score: number, breakdown: object, grade: string, trend: string }}
 */
const calculateEcoScore = (report) => {
  const {
    carbonFootprint = {},
    energyData      = {},
    waterData       = {},
    wasteData       = {},
    dietData        = {},
    transportData   = {},
  } = report;

  // Individual scores
  const scores = {
    carbon:    scoreMetric(carbonFootprint.totalAnnual,  BENCHMARKS.carbon),
    energy:    scoreMetric(energyData.monthlyKWh,         BENCHMARKS.energy),
    water:     scoreMetric(waterData.dailyLiters,         BENCHMARKS.water),
    waste:     scoreMetric(wasteData.monthlyLandfillKg,   BENCHMARKS.waste),
    diet:      scoreDiet(dietData.plantBasedMealsPerWeek),
    transport: scoreTransport(transportData.activeTransportDaysPerWeek),
  };

  // Weighted overall score
  const overall = Math.round(
    Object.entries(WEIGHTS).reduce(
      (sum, [key, weight]) => sum + (scores[key] || 50) * weight,
      0
    )
  );

  // Grade
  const grade =
    overall >= 90 ? 'A+' :
    overall >= 80 ? 'A'  :
    overall >= 70 ? 'B'  :
    overall >= 60 ? 'C'  :
    overall >= 50 ? 'D'  : 'F';

  return {
    score:     Math.min(100, Math.max(0, overall)),
    grade,
    breakdown: scores,
    weights:   WEIGHTS,
  };
};

/**
 * Calculate CO2 saved compared to average human (4 t/year)
 */
const calcCO2Saved = (actualAnnualKg) => {
  const AVERAGE_KG = 4000;
  return Math.max(0, AVERAGE_KG - actualAnnualKg);
};

/**
 * Estimate trees equivalent for CO2 offset
 * 1 tree absorbs ~22 kg CO2/year
 */
const treesEquivalent = (savedKg) => Math.round(savedKg / 22);

module.exports = {
  calculateEcoScore,
  scoreMetric,
  scoreDiet,
  scoreTransport,
  calcCO2Saved,
  treesEquivalent,
  WEIGHTS,
  BENCHMARKS,
};
