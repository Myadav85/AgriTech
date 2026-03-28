const { body } = require('express-validator');

const bookConsultation = [
  body('expert').notEmpty().withMessage('Expert ID is required').isMongoId().withMessage('Invalid expert ID'),
  body('topic').trim().notEmpty().withMessage('Topic is required'),
  body('scheduledAt')
    .notEmpty().withMessage('Scheduled date/time is required')
    .isISO8601().withMessage('Invalid date format')
    .custom((value) => {
      if (new Date(value) <= new Date()) {
        throw new Error('Scheduled time must be in the future');
      }
      return true;
    }),
  body('mode')
    .isIn(['chat', 'video', 'both'])
    .withMessage('Mode must be one of: chat, video, both'),
];

module.exports = { bookConsultation };
