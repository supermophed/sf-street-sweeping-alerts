#!/usr/bin/env node

/**
 * Database initialization script
 * Creates the data directory and initializes empty JSON files
 */

const db = require('../config/database');
const logger = require('../utils/logger');

logger.info('Initializing database...');
logger.info(`Data directory: ${db.dataDir}`);

// The database initialization happens in the constructor
// Just verify the files exist
const fs = require('fs');

if (fs.existsSync(db.usersFile)) {
  logger.info(`✓ Users file: ${db.usersFile}`);
}

if (fs.existsSync(db.schedulesFile)) {
  logger.info(`✓ Schedules file: ${db.schedulesFile}`);
}

if (fs.existsSync(db.notificationLogFile)) {
  logger.info(`✓ Notification log file: ${db.notificationLogFile}`);
}

logger.info('Database initialized successfully!');
