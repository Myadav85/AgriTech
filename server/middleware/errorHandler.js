/**
 * AppError - structured operational error for controllers to throw.
 * Usage: throw new AppError('User not found', 404)
 */
class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    this.isOperational = true;
    Error.captureStackTrace(this, this.constructor);
  }
}

const errorHandler = (err, req, res, next) => {
  // Don't log operational errors (expected: 400/404) at full stack level
  if (!err.isOperational) {
    console.error('❌ Unexpected Error:', err.message);
    console.error(err.stack);
  } else {
    console.warn(`⚠️  Operational Error [${err.statusCode}]: ${err.message}`);
  }

  // Mongoose validation error
  if (err.name === 'ValidationError') {
    const messages = Object.values(err.errors).map(e => e.message).join(', ');
    return res.status(400).json({ success: false, message: messages });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyValue || {})[0] || 'Field';
    return res.status(400).json({
      success: false,
      message: `${field.charAt(0).toUpperCase() + field.slice(1)} already exists`
    });
  }

  // Mongoose bad ObjectId
  if (err.name === 'CastError') {
    return res.status(400).json({ success: false, message: `Invalid ${err.path}: ${err.value}` });
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    return res.status(401).json({ success: false, message: 'Invalid token' });
  }
  if (err.name === 'TokenExpiredError') {
    return res.status(401).json({ success: false, message: 'Token expired', code: 'TOKEN_EXPIRED' });
  }

  // Multer file size error
  if (err.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ success: false, message: 'File too large. Maximum size is 5MB.' });
  }

  // Crop validation error from cropService
  if (err.plantIdResult) {
    return res.status(400).json({ success: false, message: err.message, plantIdResult: err.plantIdResult });
  }

  // Default (includes AppError and unknown errors)
  const status = err.statusCode || err.status || 500;
  const message = err.isOperational ? err.message : 'Internal server error';
  res.status(status).json({ success: false, message });
};

module.exports = { errorHandler, AppError };
