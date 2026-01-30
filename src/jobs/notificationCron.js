const cron = require('node-cron');
const notificationService = require('../services/notificationService');
const logger = require('../utils/logger');

// Run every day at 6:00 PM (18:00)
const CRON_SCHEDULE = '0 18 * * *';

// For testing, you can use:
// const CRON_SCHEDULE = '*/5 * * * *'; // Every 5 minutes

function startNotificationCron() {
  const timezone = process.env.NOTIFICATION_TIMEZONE || 'America/Los_Angeles';

  logger.info(`Starting notification cron job: ${CRON_SCHEDULE} (${timezone})`);

  cron.schedule(CRON_SCHEDULE, async () => {
    logger.info('=== Cron job triggered ===');

    try {
      const result = await notificationService.sendDailyNotifications();
      logger.info(`Cron job completed: ${result.sent} sent, ${result.failed} failed`);
    } catch (error) {
      logger.error('Error in notification cron job:', error);
    }
  }, {
    timezone
  });

  logger.info('Notification cron job is running');
}

// Allow manual execution for testing
async function runManually() {
  logger.info('=== Manual notification trigger ===');

  try {
    const result = await notificationService.sendDailyNotifications();
    logger.info(`Manual run completed: ${result.sent} sent, ${result.failed} failed`);
    return result;
  } catch (error) {
    logger.error('Error in manual notification run:', error);
    throw error;
  }
}

// If run directly (not imported), execute manually
if (require.main === module) {
  require('dotenv').config();
  runManually()
    .then(result => {
      console.log('Result:', result);
      process.exit(0);
    })
    .catch(error => {
      console.error('Error:', error);
      process.exit(1);
    });
}

module.exports = {
  startNotificationCron,
  runManually
};
