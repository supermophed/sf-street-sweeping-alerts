const { parsePhoneNumber } = require('libphonenumber-js');

/**
 * Format phone number to E.164 format (+14155551234)
 * @param {string} phoneNumber - Raw phone number
 * @param {string} defaultCountry - Default country code (default: 'US')
 * @returns {string} - Formatted phone number
 * @throws {Error} - If phone number is invalid
 */
function formatPhoneNumber(phoneNumber, defaultCountry = 'US') {
  try {
    const parsed = parsePhoneNumber(phoneNumber, defaultCountry);

    if (!parsed || !parsed.isValid()) {
      throw new Error('Invalid phone number');
    }

    return parsed.format('E.164');
  } catch (error) {
    throw new Error(`Invalid phone number: ${error.message}`);
  }
}

/**
 * Validate phone number
 * @param {string} phoneNumber - Phone number to validate
 * @param {string} defaultCountry - Default country code
 * @returns {boolean} - True if valid
 */
function isValidPhoneNumber(phoneNumber, defaultCountry = 'US') {
  try {
    const parsed = parsePhoneNumber(phoneNumber, defaultCountry);
    return parsed && parsed.isValid();
  } catch (error) {
    return false;
  }
}

module.exports = {
  formatPhoneNumber,
  isValidPhoneNumber
};
