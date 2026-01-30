/**
 * Date Calculator Service
 * Calculates dates for "Nth weekday of month" (e.g., 2nd Tuesday, 4th Friday)
 */

/**
 * Calculate the date for the Nth occurrence of a weekday in a given month
 * @param {number} year - Year (e.g., 2026)
 * @param {number} month - Month (0-11, JavaScript Date convention)
 * @param {number} weekOfMonth - Which occurrence (1=first, 2=second, 3=third, 4=fourth)
 * @param {number} dayOfWeek - Day (0=Sunday, 1=Monday, 2=Tuesday, ..., 6=Saturday)
 * @returns {Date|null} - The calculated date or null if doesn't exist
 */
function getNthWeekdayOfMonth(year, month, weekOfMonth, dayOfWeek) {
  // Start at the first day of the month
  let date = new Date(year, month, 1);
  let occurrenceCount = 0;

  // Iterate through the month
  while (date.getMonth() === month) {
    if (date.getDay() === dayOfWeek) {
      occurrenceCount++;
      if (occurrenceCount === weekOfMonth) {
        return date;
      }
    }
    // Move to next day
    date.setDate(date.getDate() + 1);
  }

  // Month doesn't have this occurrence (e.g., 5th Tuesday)
  return null;
}

/**
 * Get all upcoming sweeping dates for the next N months
 * @param {Object} schedule - Schedule object with week_of_month and day_of_week
 * @param {number} monthsAhead - How many months to look ahead (default: 3)
 * @returns {Array<Date>} - Array of sweeping dates
 */
function getUpcomingSweepingDates(schedule, monthsAhead = 3) {
  const dates = [];
  const today = new Date();
  const currentMonth = today.getMonth();
  const currentYear = today.getFullYear();

  for (let i = 0; i < monthsAhead; i++) {
    let month = (currentMonth + i) % 12;
    let year = currentYear + Math.floor((currentMonth + i) / 12);

    const sweepingDate = getNthWeekdayOfMonth(
      year,
      month,
      schedule.week_of_month,
      schedule.day_of_week
    );

    if (sweepingDate && sweepingDate > today) {
      dates.push(sweepingDate);
    }
  }

  return dates;
}

/**
 * Check if a given date matches a schedule's pattern
 * @param {Object} schedule - Schedule object
 * @param {Date} targetDate - Date to check
 * @returns {boolean} - True if date matches schedule
 */
function isScheduleMatchingDate(schedule, targetDate) {
  const year = targetDate.getFullYear();
  const month = targetDate.getMonth();

  // Calculate what the Nth occurrence would be for this month
  const calculatedDate = getNthWeekdayOfMonth(
    year,
    month,
    schedule.week_of_month,
    schedule.day_of_week
  );

  if (!calculatedDate) {
    return false;
  }

  // Compare dates (ignore time)
  return (
    calculatedDate.getFullYear() === targetDate.getFullYear() &&
    calculatedDate.getMonth() === targetDate.getMonth() &&
    calculatedDate.getDate() === targetDate.getDate()
  );
}

/**
 * Get tomorrow's date (at midnight)
 * @returns {Date} - Tomorrow at 00:00:00
 */
function getTomorrowDate() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow;
}

/**
 * Format date as YYYY-MM-DD
 * @param {Date} date - Date to format
 * @returns {string} - Formatted date string
 */
function formatDate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Get day name from day number
 * @param {number} dayOfWeek - 0-6
 * @returns {string} - Day name
 */
function getDayName(dayOfWeek) {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek];
}

/**
 * Format time from 24h to 12h format
 * @param {string} time - Time in HH:MM format
 * @returns {string} - Time in 12h format (e.g., "11am")
 */
function formatTime(time) {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHours = hours === 0 ? 12 : hours > 12 ? hours - 12 : hours;
  return `${displayHours}${period}`;
}

module.exports = {
  getNthWeekdayOfMonth,
  getUpcomingSweepingDates,
  isScheduleMatchingDate,
  getTomorrowDate,
  formatDate,
  getDayName,
  formatTime
};
