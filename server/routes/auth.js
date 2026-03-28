const express = require('express');
const router = express.Router();
const passport = require('passport');
const ctrl = require('../controllers/authController');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const authValidator = require('../validators/authValidator');

// Auth routes (rate-limited)
router.post('/register', authLimiter, authValidator.register, validate, ctrl.register);
router.post('/login',    authLimiter, authValidator.login,    validate, ctrl.login);
router.post('/send-otp', authLimiter, authValidator.sendOtp,  validate, ctrl.sendOtp);
router.post('/verify-otp', authValidator.verifyOtp, validate, ctrl.verifyOtp);

// Token & session
router.post('/refresh-token', ctrl.refreshToken);
router.get('/me', authenticate, ctrl.getMe);
router.post('/logout', authenticate, ctrl.logout);

// Chat room details
router.get('/chat/room-details/:roomId', authenticate, ctrl.getRoomDetails);

// ─── Google OAuth ───────────────────────────────────────────────────────────
router.get('/google', (req, res, next) => {
  if (req.query.role) req.session.selectedRole = req.query.role;
  passport.authenticate('google', { scope: ['profile', 'email'], prompt: 'select_account' })(req, res, next);
});

router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/login?error=true` }),
  async (req, res) => {
    try {
      const { generateAndSetTokens } = require('../services/authService');
      await generateAndSetTokens(req.user, res);
      res.redirect(`${process.env.FRONTEND_URL}/?login=success`);
    } catch (error) {
      console.error('Google Callback Error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
    }
  }
);

module.exports = router;
