const Schedule = require('../models/Schedule');
const User = require('../models/User');
const NotificationLog = require('../models/NotificationLog');
const smsService = require('./smsService');
const dateCalculator = require('./dateCalculator');
const logger = require('../utils/logger');

class NotificationService {
  /**
   * Main notification workflow
   * Checks for tomorrow's sweeping and sends SMS to affected users
   */
  async sendDailyNotifications() {
    logger.info('Starting daily notification check');

    const tomorrow = dateCalculator.getTomorrowDate();
    const tomorrowStr = dateCalculator.formatDate(tomorrow);

    logger.info(`Checking for sweeping on ${tomorrowStr}`);

    // Get all schedules
    const schedules = Schedule.getAll();
    let notificationsSent = 0;
    let notificationsFailed = 0;

    for (const schedule of schedules) {
      // Check if this schedule matches tomorrow
      if (dateCalculator.isScheduleMatchingDate(schedule, tomorrow)) {
        logger.info(`Schedule match found: ${schedule.street_name} (${schedule.side} side)`);

        // Find users on this street/side who haven't been notified
        const users = User.findByStreetAndSide(schedule.street_name, schedule.side);

        logger.info(`Found ${users.length} users to notify`);

        for (const user of users) {
          // Skip if already notified
          const alreadyNotified = NotificationLog.exists(
            user.id,
            schedule.id,
            tomorrowStr
          );

          if (alreadyNotified) {
            logger.info(`User ${user.phone_number} already notified, skipping`);
            continue;
          }

          // Send SMS
          try {
            const message = smsService.formatNotificationMessage(schedule, tomorrow);
            const twilioSid = await smsService.sendSMS(user.phone_number, message);

            // Log success
            NotificationLog.create({
              user_id: user.id,
              schedule_id: schedule.id,
              sweeping_date: tomorrowStr,
              sent_at: Math.floor(Date.now() / 1000),
              status: 'sent',
              twilio_sid: twilioSid
            });

            notificationsSent++;
            logger.info(`Notification sent to ${user.phone_number}`);
          } catch (error) {
            // Log failure
            NotificationLog.create({
              user_id: user.id,
              schedule_id: schedule.id,
              sweeping_date: tomorrowStr,
              sent_at: Math.floor(Date.now() / 1000),
              status: 'failed',
              error_message: error.message
            });

            notificationsFailed++;
            logger.error(`Failed to notify ${user.phone_number}: ${error.message}`);
          }
        }
      }
    }

    logger.info(`Notification check complete: ${notificationsSent} sent, ${notificationsFailed} failed`);
    return { sent: notificationsSent, failed: notificationsFailed };
  }

  /**
   * Get upcoming sweeping dates for a user
   * @param {string} phoneNumber - User's phone number
   * @param {number} monthsAhead - How many months to look ahead
   * @returns {Array} - Array of upcoming sweeping dates
   */
  getUpcomingDatesForUser(phoneNumber, monthsAhead = 3) {
    const user = User.findByPhone(phoneNumber);

    if (!user) {
      throw new Error('User not found');
    }

    const schedules = Schedule.findByStreetAndSide(user.street_name, user.side);
    const allDates = [];

    for (const schedule of schedules) {
      const dates = dateCalculator.getUpcomingSweepingDates(schedule, monthsAhead);
      allDates.push(...dates.map(date => ({
        date: dateCalculator.formatDate(date),
        day: dateCalculator.getDayName(date.getDay()),
        time: `${dateCalculator.formatTime(schedule.start_time)}-${dateCalculator.formatTime(schedule.end_time)}`,
        side: schedule.side
      })));
    }

    // Sort by date
    allDates.sort((a, b) => new Date(a.date) - new Date(b.date));

    return allDates;
  }
}

module.exports = new NotificationService();
