const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const path = require('path');
const errorHandler = require('./middleware/errorHandler');
const healthRouter = require('./routes/health');
const usersRouter = require('./routes/users');
const logger = require('./utils/logger');

const app = express();

// Security middleware
app.use(helmet());

// CORS middleware
app.use(cors());

// Body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static files (frontend)
app.use(express.static(path.join(__dirname, '../public')));

// Request logging
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// API routes
app.use('/api/health', healthRouter);
app.use('/api/users', usersRouter);

// Root endpoint
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: 'Not found'
  });
});

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
