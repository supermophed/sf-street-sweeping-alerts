const express = require('express');
const router = express.Router();
const User = require('../models/User');
const notificationService = require('../services/notificationService');
const { formatPhoneNumber } = require('../utils/phoneFormatter');
const {
  userRegistrationRules,
  userUpdateRules,
  phoneParamRules,
  validate
} = require('../middleware/validator');
const logger = require('../utils/logger');

/**
 * Register a new user
 * POST /api/users/register
 */
router.post('/register', userRegistrationRules(), validate, async (req, res, next) => {
  try {
    const { phone_number, address, street_name, side } = req.body;

    // Format phone number to E.164
    const formattedPhone = formatPhoneNumber(phone_number);

    // Create user
    const user = User.create({
      phone_number: formattedPhone,
      address,
      street_name,
      side
    });

    logger.info(`New user registered: ${formattedPhone}`);

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      user: {
        id: user.id,
        phone_number: user.phone_number,
        address: user.address,
        street_name: user.street_name,
        side: user.side
      }
    });
  } catch (error) {
    if (error.message === 'Phone number already registered') {
      return res.status(409).json({
        success: false,
        error: error.message
      });
    }
    next(error);
  }
});

/**
 * Get user details and upcoming sweeping dates
 * GET /api/users/:phone_number
 */
router.get('/:phone_number', phoneParamRules(), validate, async (req, res, next) => {
  try {
    const formattedPhone = formatPhoneNumber(req.params.phone_number);
    const user = User.findByPhone(formattedPhone);

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    // Get upcoming sweeping dates
    const upcomingDates = notificationService.getUpcomingDatesForUser(formattedPhone, 3);

    res.json({
      success: true,
      user: {
        phone_number: user.phone_number,
        address: user.address,
        street_name: user.street_name,
        side: user.side,
        notifications_paused: user.notifications_paused === 1
      },
      upcoming_sweeping_dates: upcomingDates
    });
  } catch (error) {
    next(error);
  }
});

/**
 * Update user information
 * PUT /api/users/:phone_number
 */
router.put('/:phone_number', phoneParamRules(), userUpdateRules(), validate, async (req, res, next) => {
  try {
    const formattedPhone = formatPhoneNumber(req.params.phone_number);
    const updates = {};

    if (req.body.address) updates.address = req.body.address;
    if (req.body.street_name) updates.street_name = req.body.street_name;
    if (req.body.side) updates.side = req.body.side;

    const updatedUser = User.update(formattedPhone, updates);

    logger.info(`User updated: ${formattedPhone}`);

    res.json({
      success: true,
      message: 'User updated successfully',
      user: {
        phone_number: updatedUser.phone_number,
        address: updatedUser.address,
        street_name: updatedUser.street_name,
        side: updatedUser.side
      }
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    next(error);
  }
});

/**
 * Pause notifications
 * POST /api/users/:phone_number/pause
 */
router.post('/:phone_number/pause', phoneParamRules(), validate, async (req, res, next) => {
  try {
    const formattedPhone = formatPhoneNumber(req.params.phone_number);
    User.pause(formattedPhone);

    logger.info(`Notifications paused for: ${formattedPhone}`);

    res.json({
      success: true,
      message: 'Notifications paused',
      notifications_paused: true
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    next(error);
  }
});

/**
 * Resume notifications
 * POST /api/users/:phone_number/resume
 */
router.post('/:phone_number/resume', phoneParamRules(), validate, async (req, res, next) => {
  try {
    const formattedPhone = formatPhoneNumber(req.params.phone_number);
    User.resume(formattedPhone);

    logger.info(`Notifications resumed for: ${formattedPhone}`);

    res.json({
      success: true,
      message: 'Notifications resumed',
      notifications_paused: false
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    next(error);
  }
});

/**
 * Delete user (unsubscribe)
 * DELETE /api/users/:phone_number
 */
router.delete('/:phone_number', phoneParamRules(), validate, async (req, res, next) => {
  try {
    const formattedPhone = formatPhoneNumber(req.params.phone_number);
    User.delete(formattedPhone);

    logger.info(`User deleted: ${formattedPhone}`);

    res.json({
      success: true,
      message: 'User unsubscribed successfully'
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({
        success: false,
        error: error.message
      });
    }
    next(error);
  }
});

module.exports = router;
