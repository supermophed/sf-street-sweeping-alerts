#!/usr/bin/env node

require('dotenv').config();
const app = require('./app');
const { startNotificationCron } = require('./jobs/notificationCron');
const logger = require('./utils/logger');

const PORT = process.env.PORT || 3000;

// Start the server
const server = app.listen(PORT, () => {
  logger.info(`=== SF Street Sweeping Alert System ===`);
  logger.info(`Server running on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`Dev Mode: ${process.env.DEV_MODE === 'true' ? 'ON (SMS will be logged, not sent)' : 'OFF'}`);
  logger.info(`View app: http://localhost:${PORT}`);
  logger.info(`Health check: http://localhost:${PORT}/api/health`);
});

// Start notification cron job
startNotificationCron();

// Graceful shutdown
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});
