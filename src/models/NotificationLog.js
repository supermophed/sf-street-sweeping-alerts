const db = require('../config/database');

class NotificationLog {
  static getAll() {
    return db.getNotificationLogs();
  }

  static exists(userId, scheduleId, sweepingDate) {
    const logs = db.getNotificationLogs();
    return logs.some(log =>
      log.user_id === userId &&
      log.schedule_id === scheduleId &&
      log.sweeping_date === sweepingDate
    );
  }

  static create(logData) {
    const logs = db.getNotificationLogs();

    const newLog = {
      id: logs.length > 0 ? Math.max(...logs.map(l => l.id)) + 1 : 1,
      user_id: logData.user_id,
      schedule_id: logData.schedule_id,
      sweeping_date: logData.sweeping_date,
      sent_at: logData.sent_at || Math.floor(Date.now() / 1000),
      status: logData.status,
      twilio_sid: logData.twilio_sid || null,
      error_message: logData.error_message || null
    };

    logs.push(newLog);
    db.saveNotificationLogs(logs);
    return newLog;
  }

  static getByUser(userId) {
    const logs = db.getNotificationLogs();
    return logs.filter(log => log.user_id === userId);
  }

  static getByDate(sweepingDate) {
    const logs = db.getNotificationLogs();
    return logs.filter(log => log.sweeping_date === sweepingDate);
  }
}

module.exports = NotificationLog;
