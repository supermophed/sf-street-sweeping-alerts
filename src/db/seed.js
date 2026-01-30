#!/usr/bin/env node

/**
 * Seed database with initial schedule data
 * Based on PRD: User's block has:
 * - North/One side: 2nd & 4th Tuesday, 11am-1pm
 * - South/Other side: 2nd & 4th Friday, 9am-11am
 */

const Schedule = require('../models/Schedule');
const logger = require('../utils/logger');
const readline = require('readline');

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, (answer) => {
      resolve(answer);
    });
  });
}

async function seedDatabase() {
  logger.info('=== Street Sweeping Schedule Seed ===\n');

  // Get street name
  const streetName = await question('Enter your street name (e.g., "Main Street"): ');

  if (!streetName) {
    logger.error('Street name is required');
    rl.close();
    process.exit(1);
  }

  logger.info(`\nCreating schedules for ${streetName}...`);

  try {
    // Side 1: 2nd & 4th Tuesday, 11am-1pm
    const schedule1 = Schedule.create({
      street_name: streetName,
      side: 'NORTH',
      week_of_month: 2,
      day_of_week: 2, // Tuesday
      start_time: '11:00',
      end_time: '13:00'
    });
    logger.info(`✓ Created schedule ${schedule1.id}: 2nd Tuesday, 11am-1pm (NORTH side)`);

    const schedule2 = Schedule.create({
      street_name: streetName,
      side: 'NORTH',
      week_of_month: 4,
      day_of_week: 2, // Tuesday
      start_time: '11:00',
      end_time: '13:00'
    });
    logger.info(`✓ Created schedule ${schedule2.id}: 4th Tuesday, 11am-1pm (NORTH side)`);

    // Side 2: 2nd & 4th Friday, 9am-11am
    const schedule3 = Schedule.create({
      street_name: streetName,
      side: 'SOUTH',
      week_of_month: 2,
      day_of_week: 5, // Friday
      start_time: '09:00',
      end_time: '11:00'
    });
    logger.info(`✓ Created schedule ${schedule3.id}: 2nd Friday, 9am-11am (SOUTH side)`);

    const schedule4 = Schedule.create({
      street_name: streetName,
      side: 'SOUTH',
      week_of_month: 4,
      day_of_week: 5, // Friday
      start_time: '09:00',
      end_time: '11:00'
    });
    logger.info(`✓ Created schedule ${schedule4.id}: 4th Friday, 9am-11am (SOUTH side)`);

    logger.info('\n✅ Seed data created successfully!');
    logger.info(`\nSchedules for ${streetName}:`);
    logger.info('  NORTH side: 2nd & 4th Tuesday, 11am-1pm');
    logger.info('  SOUTH side: 2nd & 4th Friday, 9am-11am');

  } catch (error) {
    logger.error('Error seeding database:', error.message);
  }

  rl.close();
}

seedDatabase();
