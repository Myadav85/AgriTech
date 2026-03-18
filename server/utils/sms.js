const axios = require('axios');

const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// In-memory OTP store (use Redis in production)
const otpStore = new Map();

const storeOTP = (mobile, otp) => {
  otpStore.set(mobile, {
    otp,
    expiresAt: Date.now() + 5 * 60 * 1000 // 5 minutes
  });
};

const verifyOTPFromStore = (mobile, otp) => {
  const record = otpStore.get(mobile);
  if (!record) return { valid: false, message: 'OTP not found or expired' };
  if (Date.now() > record.expiresAt) {
    otpStore.delete(mobile);
    return { valid: false, message: 'OTP has expired' };
  }
  if (record.otp !== otp) return { valid: false, message: 'Invalid OTP' };
  otpStore.delete(mobile);
  return { valid: true, message: 'OTP verified successfully' };
};

const sendOTPviaSMS = async (mobile, otp) => {
  // Fast2SMS integration
  if (process.env.FAST2SMS_API_KEY && process.env.NODE_ENV === 'production') {
    try {
      const response = await axios.post(
        'https://www.fast2sms.com/dev/bulk',
        {
          route: 'otp',
          variables_values: otp,
          numbers: mobile
        },
        {
          headers: {
            authorization: process.env.FAST2SMS_API_KEY,
            'Content-Type': 'application/json'
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error('Fast2SMS error:', error.message);
      throw error;
    }
  }

  // In development, just log the OTP
  console.log(`📱 [DEV MODE] OTP for ${mobile}: ${otp}`);
  return { success: true, message: 'OTP logged to console (dev mode)' };
};

module.exports = { generateOTP, storeOTP, verifyOTPFromStore, sendOTPviaSMS };
