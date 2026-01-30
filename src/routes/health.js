const express = require('express');
const router = express.Router();
const db = require('../config/database');

/**
 * Health check endpoint
 * GET /api/health
 */
router.get('/', (req, res) => {
  try {
    // Check if database files are accessible
    const users = db.getUsers();
    const schedules = db.getSchedules();

    res.json({
      status: 'ok',
      timestamp: Date.now(),
      database: {
        status: 'connected',
        users_count: users.length,
        schedules_count: schedules.length
      }
    });
  } catch (error) {
    res.status(500).json({
      status: 'error',
      message: error.message
    });
  }
});

module.exports = router;
