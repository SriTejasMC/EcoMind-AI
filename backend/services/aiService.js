// ============================================================
//  services/aiService.js — Multi-Provider AI Wrapper
// ============================================================
'use strict';

const {
  getGeminiClient,
  getOpenAIClient,
  getAnthropicClient,
} = require('../config/aiProviders');
const logger = require('../utils/logger');

// System prompt injected into every session to set persona
const SYSTEM_PROMPT = `
You are EcoMind AI, an expert sustainability assistant.
Your goal is to help users reduce their carbon footprint, adopt sustainable habits, and understand environmental science.
Tone: Encouraging, knowledgeable, friendly, and practical.
Format: Use clear paragraphs, bullet points, and emojis.
Limit: Keep responses concise (under 250 words) unless asked for details.
Do NOT hallucinate data. If you don't know, say so.
`;

/**
 * Route message to the chosen AI provider
 */
const generateResponse = async (messages, provider = process.env.DEFAULT_AI_PROVIDER || 'gemini') => {
  try {
    switch (provider) {
      case 'gemini':    return await runGemini(messages);
      case 'openai':    return await runOpenAI(messages);
      case 'claude':    return await runClaude(messages);
      case 'mock':      return await runMock(messages);
      default:          return await runMock(messages);
    }
  } catch (error) {
    logger.error(`AI Provider Error (${provider}): ${error.message}`);
    throw new Error(`AI service failed: ${error.message}`);
  }
};

// ── Gemini ────────────────────────────────────────────────
const runGemini = async (messages) => {
  const genAI = getGeminiClient();
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-pro' });
  
  // Convert standard roles to Gemini roles
  const history = messages.slice(0, -1).map(m => ({
    role: m.role === 'ai' ? 'model' : 'user',
    parts: [{ text: m.content }]
  }));

  const chat = model.startChat({
    history,
    systemInstruction: { parts: [{ text: SYSTEM_PROMPT }] }
  });

  const lastMsg = messages[messages.length - 1].content;
  const result = await chat.sendMessage(lastMsg);
  return { content: result.response.text(), provider: 'gemini' };
};

// ── OpenAI ────────────────────────────────────────────────
const runOpenAI = async (messages) => {
  const openai = getOpenAIClient();
  
  const formattedMessages = [
    { role: 'system', content: SYSTEM_PROMPT },
    ...messages.map(m => ({
      role: m.role === 'ai' ? 'assistant' : 'user',
      content: m.content
    }))
  ];

  const response = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4o',
    messages: formattedMessages,
    max_tokens: 500,
  });

  return { 
    content: response.choices[0].message.content, 
    provider: 'openai',
    tokens: response.usage.total_tokens 
  };
};

// ── Claude ────────────────────────────────────────────────
const runClaude = async (messages) => {
  const anthropic = getAnthropicClient();

  const formattedMessages = messages.map(m => ({
    role: m.role === 'ai' ? 'assistant' : 'user',
    content: m.content
  }));

  const response = await anthropic.messages.create({
    model: process.env.CLAUDE_MODEL || 'claude-3-5-sonnet-20241022',
    system: SYSTEM_PROMPT,
    messages: formattedMessages,
    max_tokens: 500,
  });

  return { 
    content: response.content[0].text, 
    provider: 'claude',
    tokens: response.usage.input_tokens + response.usage.output_tokens
  };
};

// ── Mock (Development) ────────────────────────────────────
const runMock = async (messages) => {
  // Simulate network delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  const lastMsg = messages[messages.length - 1].content.toLowerCase();
  
  let content = "I'm EcoMind Mock AI. In production, I will connect to Gemini, OpenAI, or Claude.";
  if (lastMsg.includes('solar')) content = "Solar panels can reduce your home emissions by up to 80% and pay for themselves in 6-10 years. Would you like a cost estimate?";
  if (lastMsg.includes('diet') || lastMsg.includes('food')) content = "Switching to a plant-based diet just 2 days a week can save over 500 kg of CO2 annually! 🥗";
  if (lastMsg.includes('car') || lastMsg.includes('transport')) content = "Using public transit instead of driving alone can save 2-3 tonnes of CO2 per year. 🚌";

  return { content, provider: 'mock', tokens: 42 };
};

module.exports = {
  generateResponse,
};
