const express = require('express');
const router = express.Router();
const passport = require('passport');
const User = require('../models/User');
const Consultation = require('../models/Consultation');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { generateOTP, storeOTP, verifyOTPFromStore, sendOTPviaSMS } = require('../utils/sms');
const { authenticate } = require('../middleware/auth');
const { registerValidation, loginValidation, validate } = require('../middleware/validator');
const { generateAgoraToken } = require('../utils/agora');

const isProd = process.env.NODE_ENV === 'production';

const cookieOptions = {
  httpOnly: true,
  secure: isProd,                          // HTTPS only in production
  sameSite: isProd ? 'none' : 'lax',      // 'none' needed for cross-domain (Vercel + Render)
  maxAge: 7 * 24 * 60 * 60 * 1000        // 7 days for refresh token
};

const accessCookieOptions = {
  ...cookieOptions,
  maxAge: 15 * 60 * 1000                  // 15 minutes for access token
};

// @POST /api/auth/register
router.post('/register', registerValidation, validate, async (req, res, next) => {
  try {
    const { name, mobile, email, password, role, location, language } = req.body;

    const orConditions = [];
    if (mobile && mobile.trim()) orConditions.push({ mobile: mobile.trim() });
    if (email && email.trim()) orConditions.push({ email: email.trim().toLowerCase() });
    const existing = orConditions.length > 0 ? await User.findOne({ $or: orConditions }) : null;
    if (existing) return res.status(400).json({ success: false, message: 'User already exists with this mobile/email' });

    // 1. Manual Hashing
    const hashedPassword = await User.hashPassword(password);

    // 2. Create User Instance (Memory only)
    const user = new User({
      name, mobile, email,
      password: hashedPassword,
      role, location, language
    });

    // 3. Generate Tokens (Instance has _id)
    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id, role: user.role });
    user.refreshToken = refreshToken;

    // 4. Single Save to DB
    await user.save();

    res.cookie('accessToken', accessToken, accessCookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: { user, accessToken, refreshToken }
    });
  } catch (error) { next(error); }
});

// @POST /api/auth/send-otp
router.post('/send-otp', async (req, res, next) => {
  try {
    const { mobile } = req.body;
    if (!mobile) return res.status(400).json({ success: false, message: 'Mobile number is required' });
    const otp = generateOTP();
    storeOTP(mobile, otp);
    await sendOTPviaSMS(mobile, otp);
    res.json({ success: true, message: 'OTP sent successfully', data: { mobile } });
  } catch (error) { next(error); }
});

// @POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res, next) => {
  try {
    const { mobile, otp } = req.body;
    if (!mobile || !otp) return res.status(400).json({ success: false, message: 'Mobile and OTP are required' });
    const result = verifyOTPFromStore(mobile, otp);
    if (!result.valid) return res.status(400).json({ success: false, message: result.message });

    let user = await User.findOne({ mobile });
    if (user) {
      user.isVerified = true;
      await user.save();
      const accessToken = generateAccessToken({ id: user._id, role: user.role });
      const refreshToken = generateRefreshToken({ id: user._id, role: user.role });
      user.refreshToken = refreshToken;
      await user.save();

      res.cookie('accessToken', accessToken, accessCookieOptions);
      res.cookie('refreshToken', refreshToken, cookieOptions);

      return res.json({ success: true, message: 'OTP verified', data: { user, accessToken, refreshToken } });
    }
    res.json({ success: true, message: 'OTP verified. Proceed to registration.' });
  } catch (error) { next(error); }
});

// @POST /api/auth/login
router.post('/login', loginValidation, validate, async (req, res, next) => {
  try {
    const { mobile, email, password } = req.body;
    const query = mobile ? { mobile } : { email };
    const user = await User.findOne(query).select('+password');
    if (!user || !user.password) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    if (user.isBlocked) return res.status(403).json({ success: false, message: 'Account blocked' });
    const isMatch = await user.comparePassword(password);
    if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });
    const accessToken = generateAccessToken({ id: user._id, role: user.role });
    const refreshToken = generateRefreshToken({ id: user._id, role: user.role });
    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('accessToken', accessToken, accessCookieOptions);
    res.cookie('refreshToken', refreshToken, cookieOptions);

    res.json({ success: true, message: 'Login successful', data: { user } });
  } catch (error) { next(error); }
});

// @POST /api/auth/refresh-token
router.post('/refresh-token', async (req, res, next) => {
  try {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) return res.status(400).json({ success: false, message: 'Refresh token required' });
    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.id);
    if (!user || user.refreshToken !== refreshToken) return res.status(401).json({ success: false, message: 'Invalid refresh token' });

    const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
    res.cookie('accessToken', newAccessToken, accessCookieOptions);

    res.json({ success: true, message: 'Token refreshed' });
  } catch (error) { next(error); }
});

// @GET /api/auth/me
router.get('/me', authenticate, async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// @POST /api/auth/logout
router.post('/logout', authenticate, async (req, res, next) => {
  try {
    req.user.refreshToken = '';
    await req.user.save();

    const clearCookieOptions = {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax'
    };

    res.clearCookie('accessToken', clearCookieOptions);
    res.clearCookie('refreshToken', clearCookieOptions);

    if (req.session) {
      req.session.destroy();
    }

    res.json({ success: true, message: 'Logged out successfully' });
  } catch (error) { next(error); }
});

// ─── Google OAuth ───────────────────────────────────────────────────────────

// @GET /api/auth/google
router.get('/google', (req, res, next) => {
  const { role } = req.query;
  if (role) {
    req.session.selectedRole = role;
  }
  passport.authenticate('google', {
    scope: ['profile', 'email'],
    prompt: 'select_account'
  })(req, res, next);
});

// @GET /api/auth/google/callback
router.get('/google/callback',
  passport.authenticate('google', { failureRedirect: `${process.env.FRONTEND_URL}/login?error=true` }),
  async (req, res) => {
    try {
      const user = req.user;
      const accessToken = generateAccessToken({ id: user._id, role: user.role });
      const refreshToken = generateRefreshToken({ id: user._id, role: user.role });

      // Save refresh token using updateOne to avoid triggering full document validation
      await User.updateOne({ _id: user._id }, { refreshToken });

      // Set cookies
      res.cookie('accessToken', accessToken, accessCookieOptions);
      res.cookie('refreshToken', refreshToken, cookieOptions);

      res.redirect(`${process.env.FRONTEND_URL}/?login=success`);
    } catch (error) {
      console.error('Google Callback Error:', error);
      res.redirect(`${process.env.FRONTEND_URL}/login?error=server_error`);
    }
  }
);

// GET /api/auth/chat/room-details/:roomId
router.get('/chat/room-details/:roomId', authenticate, async (req, res, next) => {
  try {
    const consultation = await Consultation.findOne({ roomId: req.params.roomId })
      .populate('expert', 'name specialization profilePhoto')
      .populate('farmer', 'name profilePhoto');

    if (!consultation) return res.status(404).json({ success: false, message: 'Room not found' });

    // Authorization check: only the specific farmer or expert can access
    if (req.user._id.toString() !== consultation.farmer._id.toString() &&
      req.user._id.toString() !== consultation.expert._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied to this room' });
    }

    // Generate a fresh token because the one in DB might be expired or dummy
    if (consultation.mode === 'video' || consultation.mode === 'both') {
      consultation.agoraToken = generateAgoraToken(consultation.roomId);
    }

    res.json({ success: true, data: { consultation, agoraAppId: process.env.AGORA_APP_ID || 'dummy_app_id' } });
  } catch (error) { next(error); }
});

module.exports = router;
