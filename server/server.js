require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const { createServer } = require('http');
const { Server } = require('socket.io');
const session = require('express-session');
const { MongoStore } = require('connect-mongo');
const cookieParser = require('cookie-parser');
const passport = require('./utils/passport');
const express_passport = require('passport');
const mongoose = require('mongoose');

const connectDB = require('./config/db');
const authRoutes = require('./routes/auth');
const farmerRoutes = require('./routes/farmer');
const buyerRoutes = require('./routes/buyer');
const fertilizerRoutes = require('./routes/fertilizer');
const expertRoutes = require('./routes/expert');
const adminRoutes = require('./routes/admin');
const sellerRoutes = require('./routes/seller');
const { errorHandler } = require('./middleware/errorHandler');
const { apiLimiter } = require('./middleware/rateLimiter');
const { setupChatHandlers } = require('./socket/chatHandler');
const logger = require('./utils/logger');

const app = express();
const httpServer = createServer(app);

// Socket.io setup
const io = new Server(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
    methods: ['GET', 'POST'],
    credentials: true
  }
});

// Security middleware
app.use(helmet({
  crossOriginEmbedderPolicy: false,
  contentSecurityPolicy: false
}));

// CORS
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// Body parsing
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(morgan('dev', { stream: logger.stream }));
app.use(cookieParser());
app.use(session({
  secret: process.env.SESSION_SECRET || 'agritech_session_secret',
  resave: false,
  saveUninitialized: false,
  store: MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    ttl: 14 * 24 * 60 * 60
  }),
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000
  }
}));
app.use(express_passport.initialize());
app.use(express_passport.session());
app.use('/api', apiLimiter);

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/auth',        authRoutes);
app.use('/api/farmer',      farmerRoutes);
app.use('/api/buyer',       buyerRoutes);
app.use('/api/fertilizers', fertilizerRoutes);
app.use('/api/expert',      expertRoutes);
app.use('/api/admin',       adminRoutes);
app.use('/api/seller',      sellerRoutes);

// Enhanced health check — includes DB connection status
app.get('/api/health', (req, res) => {
  const dbState = mongoose.connection.readyState;
  const dbStatus = ['disconnected', 'connected', 'connecting', 'disconnecting'][dbState] || 'unknown';
  res.json({
    success: true,
    message: '🌾 AgriTech API is running!',
    data: {
      status: 'ok',
      db: dbStatus,
      uptime: Math.floor(process.uptime()),
      timestamp: new Date().toISOString()
    }
  });
});

// Socket.io handlers
setupChatHandlers(io);

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Global error handler
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  httpServer.listen(PORT, () => {
    logger.info(`🚀 AgriTech Server running on port ${PORT}`);
    logger.info(`📡 Socket.io ready for real-time connections`);
  });
});

module.exports = { app, io };
