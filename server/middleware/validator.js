const { check, validationResult } = require('express-validator');

/**
 * Common validation result handler
 */
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ 
      success: false, 
      message: errors.array()[0].msg, // Return the first error message for simplicity
      errors: errors.array().map(err => ({ field: err.path, message: err.msg }))
    });
  }
  next();
};

/**
 * Registration validation rules
 */
const registerValidation = [
  check('name')
    .notEmpty().withMessage('Naam dena zaroori hai')
    .trim()
    .isLength({ min: 2, max: 40 }).withMessage('Naam 2 se 40 characters ka hona chahiye')
    .matches(/^[A-Za-z0-9@#$%^&*! ]+$/).withMessage('Naam mein invalid characters hain')
    .custom(v => /[a-zA-Z]/.test(v)).withMessage('Naam mein kam se kam ek letter hona chahiye'),
  check('role')
    .isIn(['farmer', 'buyer', 'expert', 'admin', 'seller'])
    .withMessage('Invalid role selected'),
  check('mobile')
    .optional({ checkFalsy: true })
    .isMobilePhone('en-IN').withMessage('Please provide a valid Indian mobile number')
    .isLength({ max: 15 }).withMessage('Mobile number is too long'),
  check('email')
    .optional({ checkFalsy: true })
    .isEmail().withMessage('Please provide a valid email address')
    .isLength({ max: 100 }).withMessage('Email address is too long')
    .normalizeEmail(),
  check('password')
    .isLength({ min: 6, max: 16 })
    .withMessage('Password must be between 6 and 16 characters'),
  
  // Custom validation to ensure either mobile or email is present
  check().custom((value, { req }) => {
    if (!req.body.mobile && !req.body.email) {
      throw new Error('Email ya Mobile number mein se ek dena zaroori hai.');
    }
    return true;
  })
];

/**
 * Login validation rules
 */
const loginValidation = [
  check('email')
    .optional({ checkFalsy: true })
    .isEmail().withMessage('Invalid email format')
    .isLength({ max: 100 }).withMessage('Email too long'),
  check('mobile')
    .optional({ checkFalsy: true })
    .isMobilePhone('en-IN').withMessage('Invalid mobile format')
    .isLength({ max: 15 }).withMessage('Mobile too long'),
  check().custom((value, { req }) => {
    if (!req.body.mobile && !req.body.email) {
      throw new Error('Email ya Mobile number zaroori hai.');
    }
    return true;
  }),
  check('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ max: 16 }).withMessage('Password cannot be longer than 16 characters')
];

module.exports = {
  validate,
  registerValidation,
  loginValidation
};
