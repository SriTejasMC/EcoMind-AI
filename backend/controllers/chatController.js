// ============================================================
//  controllers/chatController.js — AI Chat Logic
// ============================================================
'use strict';

const Chat = require('../models/Chat');
const { generateResponse } = require('../services/aiService');
const { getAvailableProviders } = require('../config/aiProviders');

/**
 * @desc    Send a message to the AI
 * @route   POST /api/chat/message
 * @access  Private
 */
const sendMessage = async (req, res, next) => {
  try {
    const { message, sessionId, provider } = req.body;
    
    if (!message) {
      res.status(400);
      throw new Error('Message content is required');
    }

    let chat;
    if (sessionId) {
      chat = await Chat.findOne({ _id: sessionId, user: req.user.id });
      if (!chat) {
        res.status(404);
        throw new Error('Chat session not found');
      }
    } else {
      chat = new Chat({ user: req.user.id, messages: [] });
    }

    // Add user message
    chat.messages.push({ role: 'user', content: message });

    // Send to AI Service
    const aiResult = await generateResponse(chat.messages, provider);

    // Add AI response
    chat.messages.push({
      role: 'ai',
      content: aiResult.content,
      provider: aiResult.provider,
      tokens: aiResult.tokens || 0
    });

    await chat.save();
    
    res.json({
      sessionId: chat._id,
      title: chat.title,
      message: chat.messages[chat.messages.length - 1],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get all chat sessions for user
 * @route   GET /api/chat/history
 * @access  Private
 */
const getHistory = async (req, res, next) => {
  try {
    const chats = await Chat.find({ user: req.user.id })
      .select('title topic createdAt updatedAt isActive')
      .sort('-updatedAt');
    res.json(chats);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get specific chat session
 * @route   GET /api/chat/history/:id
 * @access  Private
 */
const getSession = async (req, res, next) => {
  try {
    const chat = await Chat.findOne({ _id: req.params.id, user: req.user.id });
    if (!chat) {
      res.status(404);
      throw new Error('Chat session not found');
    }
    res.json(chat);
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a chat session
 * @route   DELETE /api/chat/history/:id
 * @access  Private
 */
const deleteSession = async (req, res, next) => {
  try {
    const chat = await Chat.findOneAndDelete({ _id: req.params.id, user: req.user.id });
    if (!chat) {
      res.status(404);
      throw new Error('Chat session not found');
    }
    res.json({ message: 'Session removed' });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get available AI providers
 * @route   GET /api/chat/providers
 * @access  Public
 */
const getProviders = (req, res) => {
  res.json(getAvailableProviders());
};

module.exports = {
  sendMessage,
  getHistory,
  getSession,
  deleteSession,
  getProviders,
};
