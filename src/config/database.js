const fs = require('fs');
const path = require('path');

// Simple JSON-based database for MVP
// In production, migrate to PostgreSQL or similar

class JSONDatabase {
  constructor(dataDir) {
    this.dataDir = dataDir;
    this.usersFile = path.join(dataDir, 'users.json');
    this.schedulesFile = path.join(dataDir, 'schedules.json');
    this.notificationLogFile = path.join(dataDir, 'notification_log.json');

    // Ensure data directory exists
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }

    // Initialize files if they don't exist
    this.initFile(this.usersFile, []);
    this.initFile(this.schedulesFile, []);
    this.initFile(this.notificationLogFile, []);
  }

  initFile(filePath, defaultData) {
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, JSON.stringify(defaultData, null, 2));
    }
  }

  read(filePath) {
    try {
      const data = fs.readFileSync(filePath, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      console.error(`Error reading ${filePath}:`, error);
      return [];
    }
  }

  write(filePath, data) {
    try {
      fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
      return true;
    } catch (error) {
      console.error(`Error writing ${filePath}:`, error);
      return false;
    }
  }

  // Users operations
  getUsers() {
    return this.read(this.usersFile);
  }

  saveUsers(users) {
    return this.write(this.usersFile, users);
  }

  // Schedules operations
  getSchedules() {
    return this.read(this.schedulesFile);
  }

  saveSchedules(schedules) {
    return this.write(this.schedulesFile, schedules);
  }

  // Notification log operations
  getNotificationLogs() {
    return this.read(this.notificationLogFile);
  }

  saveNotificationLogs(logs) {
    return this.write(this.notificationLogFile, logs);
  }
}

// Initialize database
const dataDir = process.env.DATA_DIR || './data';
const db = new JSONDatabase(dataDir);

module.exports = db;
