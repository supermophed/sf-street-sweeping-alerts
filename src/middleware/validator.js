const { body, param, validationResult } = require('express-validator');
const { isValidPhoneNumber } = require('../utils/phoneFormatter');

/**
 * Validation rules for user registration
 */
const userRegistrationRules = () => {
  return [
    body('phone_number')
      .notEmpty()
      .withMessage('Phone number is required')
      .custom(value => {
        if (!isValidPhoneNumber(value)) {
          throw new Error('Invalid phone number format');
        }
        return true;
      }),
    body('address')
      .notEmpty()
      .withMessage('Address is required')
      .isLength({ min: 5, max: 200 })
      .withMessage('Address must be between 5 and 200 characters'),
    body('street_name')
      .notEmpty()
      .withMessage('Street name is required')
      .isLength({ min: 3, max: 100 })
      .withMessage('Street name must be between 3 and 100 characters'),
    body('side')
      .notEmpty()
      .withMessage('Side is required')
      .isIn(['NORTH', 'SOUTH', 'EAST', 'WEST', 'ODD', 'EVEN'])
      .withMessage('Side must be one of: NORTH, SOUTH, EAST, WEST, ODD, EVEN')
  ];
};

/**
 * Validation rules for user update
 */
const userUpdateRules = () => {
  return [
    body('address')
      .optional()
      .isLength({ min: 5, max: 200 })
      .withMessage('Address must be between 5 and 200 characters'),
    body('street_name')
      .optional()
      .isLength({ min: 3, max: 100 })
      .withMessage('Street name must be between 3 and 100 characters'),
    body('side')
      .optional()
      .isIn(['NORTH', 'SOUTH', 'EAST', 'WEST', 'ODD', 'EVEN'])
      .withMessage('Side must be one of: NORTH, SOUTH, EAST, WEST, ODD, EVEN')
  ];
};

/**
 * Validation rules for phone number parameter
 */
const phoneParamRules = () => {
  return [
    param('phone_number')
      .notEmpty()
      .withMessage('Phone number is required')
      .custom(value => {
        if (!isValidPhoneNumber(value)) {
          throw new Error('Invalid phone number format');
        }
        return true;
      })
  ];
};

/**
 * Middleware to check validation results
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

module.exports = {
  userRegistrationRules,
  userUpdateRules,
  phoneParamRules,
  validate
};
