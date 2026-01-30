const db = require('../config/database');

class Schedule {
  static getAll() {
    return db.getSchedules();
  }

  static findByStreet(streetName) {
    const schedules = db.getSchedules();
    return schedules.filter(s => s.street_name === streetName);
  }

  static findByStreetAndSide(streetName, side) {
    const schedules = db.getSchedules();
    return schedules.filter(s => s.street_name === streetName && s.side === side);
  }

  static create(scheduleData) {
    const schedules = db.getSchedules();

    const newSchedule = {
      id: schedules.length > 0 ? Math.max(...schedules.map(s => s.id)) + 1 : 1,
      street_name: scheduleData.street_name,
      side: scheduleData.side,
      week_of_month: scheduleData.week_of_month,
      day_of_week: scheduleData.day_of_week,
      start_time: scheduleData.start_time,
      end_time: scheduleData.end_time,
      created_at: Math.floor(Date.now() / 1000)
    };

    schedules.push(newSchedule);
    db.saveSchedules(schedules);
    return newSchedule;
  }

  static delete(id) {
    const schedules = db.getSchedules();
    const filtered = schedules.filter(s => s.id !== id);

    if (filtered.length === schedules.length) {
      throw new Error('Schedule not found');
    }

    db.saveSchedules(filtered);
    return true;
  }
}

module.exports = Schedule;
