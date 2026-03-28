const { body } = require('express-validator');

const createCrop = [
  body('cropType').trim().notEmpty().withMessage('Crop type is required'),
  body('quantity')
    .notEmpty().withMessage('Quantity is required')
    .isNumeric().withMessage('Quantity must be a number')
    .isFloat({ min: 0.1 }).withMessage('Quantity must be greater than 0'),
  body('unit')
    .isIn(['kg', 'quintal', 'ton', 'piece', 'dozen', 'litre'])
    .withMessage('Invalid unit'),
  body('price')
    .notEmpty().withMessage('Price is required')
    .isNumeric().withMessage('Price must be a number')
    .isFloat({ min: 1 }).withMessage('Price must be greater than 0'),
];

const updateCrop = [
  body('price')
    .optional()
    .isNumeric().withMessage('Price must be a number')
    .isFloat({ min: 1 }).withMessage('Price must be greater than 0'),
  body('quantity')
    .optional()
    .isNumeric().withMessage('Quantity must be a number')
    .isFloat({ min: 0.1 }).withMessage('Quantity must be greater than 0'),
];

module.exports = { createCrop, updateCrop };
