// ============================================================
//  models/Chat.js — AI Chat Session Schema
// ============================================================
'use strict';

const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      enum: ['user', 'ai', 'system'],
      required: true,
    },
    content: {
      type: String,
      required: true,
    },
    provider: {
      type: String,
      enum: ['gemini', 'openai', 'claude', 'mock'],
    },
    tokens: {
      type: Number,
      default: 0,
    }
  },
  { _id: false, timestamps: true }
);

const chatSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      default: 'New Conversation',
    },
    messages: [messageSchema],
    topic: {
      type: String,
      enum: ['general', 'energy', 'diet', 'transport', 'waste', 'water', 'offset'],
      default: 'general',
    },
    isActive: {
      type: Boolean,
      default: true,
    }
  },
  {
    timestamps: true,
  }
);

// Auto-generate title based on first user message if default
chatSessionSchema.pre('save', function (next) {
  if (this.isModified('messages') && this.messages.length > 0 && this.title === 'New Conversation') {
    const firstUserMsg = this.messages.find(m => m.role === 'user');
    if (firstUserMsg) {
      // Truncate to 30 chars
      this.title = firstUserMsg.content.length > 30 
        ? firstUserMsg.content.substring(0, 30) + '...'
        : firstUserMsg.content;
    }
  }
  next();
});

module.exports = mongoose.model('Chat', chatSessionSchema);
