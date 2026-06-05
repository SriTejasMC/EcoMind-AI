// ============================================================
//  EcoMind AI — Main Server Entry Point
//  server.js
// ============================================================
'use strict';

const express    = require('express');
const mongoose   = require('mongoose');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const path       = require('path');
require('dotenv').config();

const connectDB         = require('./config/db');
const { initSocket }    = require('./config/socket');
const logger            = require('./utils/logger');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const { globalLimiter } = require('./middleware/rateLimiter');

// ── Routes ────────────────────────────────────────────────
const authRoutes        = require('./routes/authRoutes');
const userRoutes        = require('./routes/userRoutes');
const chatRoutes        = require('./routes/chatRoutes');
const analyticsRoutes   = require('./routes/analyticsRoutes');
const adminRoutes       = require('./routes/adminRoutes');

// ── App init ──────────────────────────────────────────────
const app  = express();
const PORT = process.env.PORT || 5000;

// ── Connect Database ──────────────────────────────────────
connectDB();

// ── Security Middleware ───────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

// ── CORS ──────────────────────────────────────────────────
const allowedOrigins = [
  process.env.FRONTEND_URL || 'http://localhost:3000',
  'http://localhost:5500',   // VS Code Live Server
  'http://127.0.0.1:5500',
  'http://localhost:5173',   // Vite
  'null',                    // file:// requests during dev
];

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (file://, Postman, curl)
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: ${origin}`));
    }
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Body Parsing ──────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Logging ───────────────────────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Rate Limiting ─────────────────────────────────────────
app.use('/api', globalLimiter);

// ── Health Check ──────────────────────────────────────────
app.get('/health', (req, res) => {
  res.json({
    status:    'healthy',
    service:   'EcoMind AI API',
    version:   '1.0.0',
    timestamp: new Date().toISOString(),
    db:        mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
    env:       process.env.NODE_ENV,
  });
});

// ── API Routes ────────────────────────────────────────────
app.use('/api/auth',      authRoutes);
app.use('/api/users',     userRoutes);
app.use('/api/chat',      chatRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/admin',     adminRoutes);

// ── API Info ──────────────────────────────────────────────
app.get('/api', (req, res) => {
  res.json({
    message: '🌿 EcoMind AI API',
    version: '1.0.0',
    docs:    `http://localhost:${PORT}/api`,
    endpoints: {
      auth:      '/api/auth',
      users:     '/api/users',
      chat:      '/api/chat',
      analytics: '/api/analytics',
      health:    '/health',
    },
  });
});

// ── Error Handlers ────────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

// ── Start Server ──────────────────────────────────────────
const http = require('http');
const server = http.createServer(app);

// Initialize Socket.io
initSocket(server);

server.listen(PORT, () => {
  logger.info(`🌿 EcoMind AI server running on port ${PORT} [${process.env.NODE_ENV}]`);
});

// ── Graceful Shutdown ─────────────────────────────────────
process.on('SIGTERM', () => {
  logger.info('SIGTERM received — shutting down gracefully');
  server.close(() => {
    mongoose.connection.close(false, () => {
      logger.info('MongoDB connection closed');
      process.exit(0);
    });
  });
});

process.on('unhandledRejection', (err) => {
  logger.error(`Unhandled Rejection: ${err.message}`);
  server.close(() => process.exit(1));
});

module.exports = app;
