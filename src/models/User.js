const db = require('../config/database');

class User {
  static getAll() {
    return db.getUsers();
  }

  static findByPhone(phoneNumber) {
    const users = db.getUsers();
    return users.find(u => u.phone_number === phoneNumber);
  }

  static findByStreet(streetName) {
    const users = db.getUsers();
    return users.filter(u => u.street_name === streetName && !u.notifications_paused);
  }

  static findByStreetAndSide(streetName, side) {
    const users = db.getUsers();
    return users.filter(u =>
      u.street_name === streetName &&
      u.side === side &&
      !u.notifications_paused
    );
  }

  static create(userData) {
    const users = db.getUsers();

    // Check if phone number already exists
    if (users.find(u => u.phone_number === userData.phone_number)) {
      throw new Error('Phone number already registered');
    }

    const newUser = {
      id: users.length > 0 ? Math.max(...users.map(u => u.id)) + 1 : 1,
      phone_number: userData.phone_number,
      address: userData.address,
      street_name: userData.street_name,
      side: userData.side,
      notifications_paused: 0,
      created_at: Math.floor(Date.now() / 1000),
      updated_at: Math.floor(Date.now() / 1000)
    };

    users.push(newUser);
    db.saveUsers(users);
    return newUser;
  }

  static update(phoneNumber, updates) {
    const users = db.getUsers();
    const index = users.findIndex(u => u.phone_number === phoneNumber);

    if (index === -1) {
      throw new Error('User not found');
    }

    users[index] = {
      ...users[index],
      ...updates,
      updated_at: Math.floor(Date.now() / 1000)
    };

    db.saveUsers(users);
    return users[index];
  }

  static pause(phoneNumber) {
    return this.update(phoneNumber, { notifications_paused: 1 });
  }

  static resume(phoneNumber) {
    return this.update(phoneNumber, { notifications_paused: 0 });
  }

  static delete(phoneNumber) {
    const users = db.getUsers();
    const filtered = users.filter(u => u.phone_number !== phoneNumber);

    if (filtered.length === users.length) {
      throw new Error('User not found');
    }

    db.saveUsers(filtered);
    return true;
  }
}

module.exports = User;
