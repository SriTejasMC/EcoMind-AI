// ============================================================
//  config/aiProviders.js — AI SDK Configuration
// ============================================================
'use strict';

const { GoogleGenerativeAI } = require('@google/generative-ai');
const OpenAI                 = require('openai');
const Anthropic              = require('@anthropic-ai/sdk');

let geminiClient   = null;
let openaiClient   = null;
let anthropicClient = null;

// ── Lazy-init Gemini ──────────────────────────────────────
const getGeminiClient = () => {
  if (!geminiClient) {
    if (!process.env.GEMINI_API_KEY) throw new Error('GEMINI_API_KEY is not set');
    geminiClient = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
  return geminiClient;
};

// ── Lazy-init OpenAI ──────────────────────────────────────
const getOpenAIClient = () => {
  if (!openaiClient) {
    if (!process.env.OPENAI_API_KEY) throw new Error('OPENAI_API_KEY is not set');
    openaiClient = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return openaiClient;
};

// ── Lazy-init Anthropic ───────────────────────────────────
const getAnthropicClient = () => {
  if (!anthropicClient) {
    if (!process.env.ANTHROPIC_API_KEY) throw new Error('ANTHROPIC_API_KEY is not set');
    anthropicClient = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }
  return anthropicClient;
};

// ── Available providers list ──────────────────────────────
const getAvailableProviders = () => {
  const providers = [];
  if (process.env.GEMINI_API_KEY)    providers.push({ id: 'gemini',   name: 'Google Gemini',    model: 'gemini-1.5-pro' });
  if (process.env.OPENAI_API_KEY)    providers.push({ id: 'openai',   name: 'OpenAI GPT',       model: process.env.OPENAI_MODEL || 'gpt-4o' });
  if (process.env.ANTHROPIC_API_KEY) providers.push({ id: 'claude',   name: 'Anthropic Claude', model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022' });
  providers.push({ id: 'mock', name: 'EcoMind Mock AI (Dev)', model: 'mock-v1' });
  return providers;
};

module.exports = {
  getGeminiClient,
  getOpenAIClient,
  getAnthropicClient,
  getAvailableProviders,
};
