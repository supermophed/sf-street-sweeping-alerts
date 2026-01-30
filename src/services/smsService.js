const twilio = require('twilio');
const config = require('../config/twilio');
const logger = require('../utils/logger');

class SMSService {
  constructor() {
    this.devMode = config.devMode;

    if (!this.devMode) {
      // Only initialize Twilio client in production mode
      if (!config.accountSid || !config.authToken || !config.phoneNumber) {
        logger.warn('Twilio credentials not configured. Running in dev mode.');
        this.devMode = true;
      } else {
        this.client = twilio(config.accountSid, config.authToken);
        this.fromNumber = config.phoneNumber;
      }
    }
  }

  /**
   * Send SMS message
   * @param {string} toNumber - Recipient phone number (E.164 format)
   * @param {string} message - Message text
   * @returns {Promise<string>} - Twilio message SID (or fake ID in dev mode)
   */
  async sendSMS(toNumber, message) {
    // Development mode: just log the message
    if (this.devMode) {
      logger.info(`[DEV MODE] SMS to ${toNumber}:`);
      logger.info(`Message: ${message}`);
      return `dev_${Date.now()}`;
    }

    // Production mode: actually send via Twilio
    try {
      const result = await this.client.messages.create({
        body: message,
        from: this.fromNumber,
        to: toNumber
      });

      logger.info(`SMS sent to ${toNumber}: ${result.sid}`);
      return result.sid;
    } catch (error) {
      logger.error(`Failed to send SMS to ${toNumber}:`, error);
      throw error;
    }
  }

  /**
   * Format a street sweeping notification message
   * @param {Object} schedule - Schedule object
   * @param {Date} sweepingDate - The sweeping date
   * @returns {string} - Formatted message
   */
  formatNotificationMessage(schedule, sweepingDate) {
    const dateCalculator = require('./dateCalculator');

    const dayName = dateCalculator.getDayName(sweepingDate.getDay());
    const dateStr = sweepingDate.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
    const startTime = dateCalculator.formatTime(schedule.start_time);
    const endTime = dateCalculator.formatTime(schedule.end_time);

    return `Street Sweeping Alert! 🧹\n\nTomorrow, ${dayName}, ${dateStr} from ${startTime}-${endTime}\nStreet: ${schedule.street_name} (${schedule.side} side)\n\nPlease move your vehicle to avoid a ticket.\n\nReply STOP to unsubscribe`;
  }
}

module.exports = new SMSService();
