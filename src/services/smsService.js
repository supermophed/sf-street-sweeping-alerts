const logger = require('../utils/logger');
require('dotenv').config();

class SMSService {
  constructor() {
    this.provider = process.env.SMS_PROVIDER || 'aws';
    this.devMode = process.env.DEV_MODE === 'true';

    if (this.devMode) {
      logger.info('SMS Service running in DEV MODE - messages will be logged, not sent');
      return;
    }

    // Initialize the appropriate provider
    if (this.provider === 'twilio') {
      this.initializeTwilio();
    } else if (this.provider === 'aws') {
      this.initializeAWS();
    } else {
      logger.warn(`Unknown SMS provider: ${this.provider}. Falling back to dev mode.`);
      this.devMode = true;
    }
  }

  initializeTwilio() {
    const twilio = require('twilio');
    const accountSid = process.env.TWILIO_ACCOUNT_SID;
    const authToken = process.env.TWILIO_AUTH_TOKEN;
    const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

    if (!accountSid || !authToken || !phoneNumber) {
      logger.warn('Twilio credentials not configured. Running in dev mode.');
      this.devMode = true;
      return;
    }

    this.twilioClient = twilio(accountSid, authToken);
    this.fromNumber = phoneNumber;
    logger.info('SMS Service initialized with Twilio');
  }

  initializeAWS() {
    try {
      const { SNSClient } = require('@aws-sdk/client-sns');

      const region = process.env.AWS_REGION || 'us-west-2';
      const accessKeyId = process.env.AWS_ACCESS_KEY_ID;
      const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY;

      if (!accessKeyId || !secretAccessKey) {
        logger.warn('AWS credentials not configured. Running in dev mode.');
        this.devMode = true;
        return;
      }

      this.snsClient = new SNSClient({
        region,
        credentials: {
          accessKeyId,
          secretAccessKey
        }
      });

      this.awsRegion = region;
      this.awsSenderId = process.env.AWS_SNS_SENDER_ID || 'StreetSweep';
      logger.info(`SMS Service initialized with AWS SNS (region: ${region})`);
    } catch (error) {
      logger.error('Failed to initialize AWS SNS. Install @aws-sdk/client-sns:', error.message);
      logger.warn('Falling back to dev mode. Run: npm install @aws-sdk/client-sns');
      this.devMode = true;
    }
  }

  /**
   * Send SMS message
   * @param {string} toNumber - Recipient phone number (E.164 format)
   * @param {string} message - Message text
   * @returns {Promise<string>} - Message ID (or fake ID in dev mode)
   */
  async sendSMS(toNumber, message) {
    // Development mode: just log the message
    if (this.devMode) {
      logger.info(`[DEV MODE] SMS to ${toNumber}:`);
      logger.info(`Message: ${message}`);
      return `dev_${Date.now()}`;
    }

    // Send via the configured provider
    if (this.provider === 'twilio') {
      return await this.sendViaTwilio(toNumber, message);
    } else if (this.provider === 'aws') {
      return await this.sendViaAWS(toNumber, message);
    }
  }

  /**
   * Send SMS via Twilio
   */
  async sendViaTwilio(toNumber, message) {
    try {
      const result = await this.twilioClient.messages.create({
        body: message,
        from: this.fromNumber,
        to: toNumber
      });

      logger.info(`[Twilio] SMS sent to ${toNumber}: ${result.sid}`);
      return result.sid;
    } catch (error) {
      logger.error(`[Twilio] Failed to send SMS to ${toNumber}:`, error);
      throw error;
    }
  }

  /**
   * Send SMS via AWS SNS
   */
  async sendViaAWS(toNumber, message) {
    try {
      const { PublishCommand } = require('@aws-sdk/client-sns');

      const params = {
        Message: message,
        PhoneNumber: toNumber,
        MessageAttributes: {
          'AWS.SNS.SMS.SenderID': {
            DataType: 'String',
            StringValue: this.awsSenderId
          },
          'AWS.SNS.SMS.SMSType': {
            DataType: 'String',
            StringValue: 'Transactional' // Transactional = high priority, more reliable
          }
        }
      };

      const command = new PublishCommand(params);
      const result = await this.snsClient.send(command);

      logger.info(`[AWS SNS] SMS sent to ${toNumber}: ${result.MessageId}`);
      return result.MessageId;
    } catch (error) {
      logger.error(`[AWS SNS] Failed to send SMS to ${toNumber}:`, error);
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
