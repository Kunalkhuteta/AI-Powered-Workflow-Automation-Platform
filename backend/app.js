/**
 * Express Application Configuration
 * Responsibility: Configures Express app with middleware and routes
 * - Sets up security middleware (helmet, cors, rate limiting)
 * - Configures body parsing
 * - Mounts route handlers
 * - Configures error handling
 * - Separates app configuration from server startup (for testing)
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');

const { errorHandler, notFound } = require('./middleware/errorHandling.middleware');
const authRoutes = require('./routes/auth.routes');
const workflowRoutes = require('./routes/workflow.routes');
 
// Initialize Express app
const app = express();

/**
 * Security Middleware
 */

// Helmet: Sets various HTTP headers for security
app.use(helmet());

// CORS: Enable Cross-Origin Resource Sharing
// Allow both local development servers and the deployed Vercel frontend
const allowedOrigins = [
  'http://localhost:3000',
  'http://127.0.0.1:3000',
  'http://localhost:5173', // Vite default
  'http://127.0.0.1:5173',
  process.env.CLIENT_URL
].filter(Boolean);

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        // If it's a deployed Vercel preview URL, it might be dynamic.
        // For maximum compatibility during deployment phase, we can allow it
        // or check if it ends with vercel.app
        if (origin.endsWith('vercel.app')) {
          callback(null, true);
        } else {
          callback(new Error('Not allowed by CORS'));
        }
      }
    },
    credentials: true,
  })
);

// Rate Limiting: Prevent brute force attacks
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true, // Return rate limit info in headers
  legacyHeaders: false,
});

// Apply rate limiting to all routes
app.use('/api/', limiter);

// Stricter rate limiting for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 requests per windowMs
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true, // Don't count successful requests
});

/**
 * Body Parsing Middleware
 */

// Parse JSON payloads
app.use(express.json({ limit: '10mb' }));

// Parse URL-encoded payloads
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

/**
 * Logging Middleware
 */

// Morgan: HTTP request logger (only in development)
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

/**
 * Health Check Route
 * Useful for monitoring and load balancers
 */
app.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

/**
 * API Routes
 */

// Mount authentication routes
app.use('/api/auth', authLimiter, authRoutes);

// Mount workflow routes
app.use('/api/workflows', workflowRoutes);

/**
 * Welcome Route
 */
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'AI Workflow Automation Platform API',
    version: '1.0.0',
    documentation: '/api/docs',
  });
});

/**
 * Error Handling Middleware
 * Must be registered after all routes
 */

// 404 handler - catches requests to non-existent routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

module.exports = app;