const User = require('../models/User');
const Consultation = require('../models/Consultation');
const { generateAndSetTokens, clearAuthCookies } = require('../services/authService');
const { generateOTP, storeOTP, verifyOTPFromStore, sendOTPviaSMS } = require('../utils/sms');
const { generateAccessToken, verifyRefreshToken } = require('../utils/jwt');
const asyncHandler = require('../middleware/asyncHandler');

// @POST /api/auth/register
exports.register = asyncHandler(async (req, res) => {
  const { name, mobile, email, password, role, location, language } = req.body;

  if (!mobile && !email) {
    return res.status(400).json({ success: false, message: 'Mobile or email is required' });
  }

  const orConditions = [];
  if (mobile?.trim()) orConditions.push({ mobile: mobile.trim() });
  if (email?.trim()) orConditions.push({ email: email.trim().toLowerCase() });

  const existing = orConditions.length ? await User.findOne({ $or: orConditions }) : null;
  if (existing) return res.status(400).json({ success: false, message: 'User already exists with this mobile/email' });

  const user = await User.create({ name, mobile, email, password, role, location, language });
  const tokens = await generateAndSetTokens(user, res);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: { user, ...tokens }
  });
});

// @POST /api/auth/login
exports.login = asyncHandler(async (req, res) => {
  const { mobile, email, password } = req.body;
  const query = mobile ? { mobile } : { email };
  const user = await User.findOne(query).select('+password');

  if (!user || !user.password) return res.status(401).json({ success: false, message: 'Invalid credentials' });
  if (user.isBlocked) return res.status(403).json({ success: false, message: 'Account blocked. Contact support.' });

  const isMatch = await user.comparePassword(password);
  if (!isMatch) return res.status(401).json({ success: false, message: 'Invalid credentials' });

  await generateAndSetTokens(user, res);
  res.json({ success: true, message: 'Login successful', data: { user } });
});

// @POST /api/auth/send-otp
exports.sendOtp = asyncHandler(async (req, res) => {
  const { mobile } = req.body;
  const otp = generateOTP();
  storeOTP(mobile, otp);
  await sendOTPviaSMS(mobile, otp);
  res.json({ success: true, message: 'OTP sent successfully', data: { mobile } });
});

// @POST /api/auth/verify-otp
exports.verifyOtp = asyncHandler(async (req, res) => {
  const { mobile, otp } = req.body;
  const result = verifyOTPFromStore(mobile, otp);
  if (!result.valid) return res.status(400).json({ success: false, message: result.message });

  const user = await User.findOne({ mobile });
  if (user) {
    user.isVerified = true;
    const tokens = await generateAndSetTokens(user, res);
    return res.json({ success: true, message: 'OTP verified', data: { user, ...tokens } });
  }
  res.json({ success: true, message: 'OTP verified. Proceed to registration.' });
});

// @POST /api/auth/refresh-token
exports.refreshToken = asyncHandler(async (req, res) => {
  const refreshToken = req.cookies?.refreshToken;
  if (!refreshToken) return res.status(400).json({ success: false, message: 'Refresh token required' });

  const decoded = verifyRefreshToken(refreshToken);
  const user = await User.findById(decoded.id);
  if (!user || user.refreshToken !== refreshToken) {
    return res.status(401).json({ success: false, message: 'Invalid refresh token' });
  }

  const newAccessToken = generateAccessToken({ id: user._id, role: user.role });
  res.cookie('accessToken', newAccessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60 * 1000
  });
  res.json({ success: true, message: 'Token refreshed' });
});

// @GET /api/auth/me
exports.getMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { user: req.user } });
});

// @POST /api/auth/logout
exports.logout = asyncHandler(async (req, res) => {
  req.user.refreshToken = '';
  await req.user.save();
  clearAuthCookies(res);
  if (req.session) req.session.destroy();
  res.json({ success: true, message: 'Logged out successfully' });
});

// @GET /api/auth/chat/room-details/:roomId
exports.getRoomDetails = asyncHandler(async (req, res) => {
  const consultation = await Consultation.findOne({ roomId: req.params.roomId })
    .populate('expert', 'name specialization profilePhoto')
    .populate('farmer', 'name profilePhoto');

  if (!consultation) return res.status(404).json({ success: false, message: 'Room not found' });

  const userId = req.user._id.toString();
  if (userId !== consultation.farmer._id.toString() && userId !== consultation.expert._id.toString()) {
    return res.status(403).json({ success: false, message: 'Access denied to this room' });
  }

  res.json({ success: true, data: { consultation, agoraAppId: process.env.AGORA_APP_ID || 'dummy_app_id' } });
});
