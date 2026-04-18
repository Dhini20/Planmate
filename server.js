const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
// Increase payload limits to accept base64 images and larger JSON bodies
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Security headers middleware - prevent password-manager autofill on auth endpoints
app.use((req, res, next) => {
  // Set headers to prevent browser caching of password form data
  if (req.path.includes('/auth/login') || req.path.includes('/auth/register')) {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
    res.setHeader('Pragma', 'no-cache');
    res.setHeader('Expires', '0');
  }
  // Security headers
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

// MongoDB Connection
mongoose
  .connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/planmateDB', {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log(' MongoDB connected successfully'))
  .catch((err) => console.log(' MongoDB connection error:', err));

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/users', require('./routes/users'));
app.use('/api/services', require('./routes/services'));
app.use('/api/bookings', require('./routes/bookings'));
app.use('/api/messages', require('./routes/messageRoutes'));
app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/notifications', require('./routes/notificationRoutes'));
app.use('/api/subscribe', require('./routes/subscribe'));
app.use('/api/vendor', require('./routes/vendorRoutes'));
app.use('/api/shop', require('./routes/shopRoutes'));
app.use('/api/categories', require('./routes/categories'));
// Packages
app.use('/api/packages', require('./routes/packageRoutes'));
// Note: bookings route already exists and was enhanced to support packages / availability checks


// Health check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'OK',
    message: 'PlanMate Backend is running successfully',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected',
  });
});

// Default route
app.get('/', (req, res) => {
  res.json({
    message: 'Welcome to PlanMate Backend API',
    version: '1.0.0',
    endpoints: {
      auth: {
        register: 'POST /api/auth/register',
        login: 'POST /api/auth/login',
        forgotPassword: 'POST /api/auth/forgot-password',
        resetPassword: 'POST /api/auth/reset-password',
      },
      health: 'GET /api/health',
    },
  });
});

// Error handling
app.use((err, req, res, next) => {
  console.error(' Error:', err.stack);
  res.status(500).json({
    success: false,
    message: 'Something went wrong!',
    error: process.env.NODE_ENV === 'development' ? err.message : {},
  });
});

// 404 handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'Route not found',
  });
});

//  Start Server with Safe Port Handling (with Socket.IO)
const DEFAULT_PORT = process.env.PORT || 5000;
const http = require('http');
const { Server } = require('socket.io');

const startServer = (port) => {
  const serverInstance = http.createServer(app);
  const ioInstance = new Server(serverInstance, {
    cors: {
      origin: process.env.FRONTEND_ORIGIN || '*',
      methods: ['GET', 'POST']
    }
  });

  // Simple socket identity join - clients should send { userId, email }
  ioInstance.on('connection', (socket) => {
    console.log('Socket connected', socket.id);
    socket.on('identify', (payload) => {
      try {
        if (!payload) return;
        if (payload.userId) socket.join(`user:${payload.userId}`);
        if (payload.email) socket.join(`userEmail:${payload.email}`);
      } catch (e) {
        console.warn('Socket identify error:', e.message);
      }
    });
  });

  // Make io accessible to routes
  app.set('io', ioInstance);

  serverInstance.listen(port, () => {
    console.log(` Server is running on port ${port}`);
    console.log(` Health check: http://localhost:${port}/api/health`);
  }).on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.log(` Port ${port} is busy, trying next...`);
      // Slight delay to avoid tight recursion
      setTimeout(() => startServer(Number(port) + 1), 100);
    } else {
      console.error(' Server error:', err);
    }
  });
};

startServer(DEFAULT_PORT);
