const { body } = require('express-validator');

const register = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('role')
    .isIn(['farmer', 'buyer', 'expert', 'seller'])
    .withMessage('Role must be one of: farmer, buyer, expert, seller'),
  body('email')
    .optional({ checkFalsy: true })
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('mobile')
    .optional({ checkFalsy: true })
    .matches(/^(\+91|91)?[6-9]\d{9}$/).withMessage('Please provide a valid Indian mobile number'),
  body('password')
    .optional({ checkFalsy: true })
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
    .isLength({ max: 16 }).withMessage('Password cannot exceed 16 characters'),
];

const login = [
  body('email').optional().isEmail().withMessage('Invalid email format'),
  body('mobile').optional().matches(/^(\+91|91)?[6-9]\d{9}$/).withMessage('Invalid mobile number'),
  body('password').notEmpty().withMessage('Password is required'),
];

const sendOtp = [
  body('mobile')
    .notEmpty().withMessage('Mobile number is required')
    .matches(/^(\+91|91)?[6-9]\d{9}$/).withMessage('Please provide a valid Indian mobile number'),
];

const verifyOtp = [
  body('mobile').notEmpty().withMessage('Mobile number is required'),
  body('otp').notEmpty().withMessage('OTP is required').isLength({ min: 4, max: 6 }),
];

module.exports = { register, login, sendOtp, verifyOtp };
