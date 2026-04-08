const { generateAccessToken, generateRefreshToken } = require('../utils/jwt');

const isProd = process.env.NODE_ENV === 'production';
const COOKIE_BASE = {
  httpOnly: true,
  secure: isProd,
  sameSite: isProd ? 'none' : 'lax'   // 'none' for cross-domain (Vercel + Render)
};

const ACCESS_COOKIE_OPTIONS  = { ...COOKIE_BASE, maxAge: 15 * 60 * 1000 };
const REFRESH_COOKIE_OPTIONS = { ...COOKIE_BASE, maxAge: 7 * 24 * 60 * 60 * 1000 };

const generateAndSetTokens = async (user, res) => {
  const payload = { id: user._id, role: user.role };
  const accessToken  = generateAccessToken(payload);
  const refreshToken = generateRefreshToken(payload);
  user.refreshToken  = refreshToken;
  await user.save();
  res.cookie('accessToken',  accessToken,  ACCESS_COOKIE_OPTIONS);
  res.cookie('refreshToken', refreshToken, REFRESH_COOKIE_OPTIONS);
  return { accessToken, refreshToken };
};

const clearAuthCookies = (res) => {
  const opts = { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax' };
  res.clearCookie('accessToken',  opts);
  res.clearCookie('refreshToken', opts);
};

module.exports = { generateAndSetTokens, clearAuthCookies, ACCESS_COOKIE_OPTIONS, REFRESH_COOKIE_OPTIONS };
