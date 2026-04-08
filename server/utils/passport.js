const passport = require('passport');
const GoogleStrategy = require('passport-google-oauth20').Strategy;
const User = require('../models/User');

if (!process.env.GOOGLE_CLIENT_ID || !process.env.GOOGLE_CLIENT_SECRET) {
  console.error('❌ CRITICAL: GOOGLE_CLIENT_ID or GOOGLE_CLIENT_SECRET is missing in .env');
  console.error('Please add them to continue. OAuth will not work without these.');
}

passport.use(new GoogleStrategy({
    clientID: process.env.GOOGLE_CLIENT_ID || 'placeholder_id',
    clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'placeholder_secret',
    callbackURL: `${process.env.SERVER_URL || 'http://localhost:5000'}/api/auth/google/callback`,
    proxy: true,
    passReqToCallback: true
  },
  async (req, accessToken, refreshToken, profile, done) => {
    try {
      const email = profile.emails?.[0]?.value;
      if (!email) return done(new Error('No email found in Google profile'), null);

      let user = await User.findOne({
        $or: [{ googleId: profile.id }, { email: email }]
      });

      const selectedRole = req.session?.selectedRole || 'farmer';

      if (!user) {
        // New Google user — no password needed
        user = new User({
          googleId: profile.id,
          name: profile.displayName,
          email: email,
          profilePhoto: profile.photos?.[0]?.value || '',
          isVerified: true,
          role: selectedRole
          // password intentionally omitted — Google users don't need one
        });
        await user.save();
      } else if (!user.googleId) {
        // Link Google account to existing email-registered account
        user.googleId = profile.id;
        if (!user.profilePhoto) user.profilePhoto = profile.photos?.[0]?.value || '';
        // Use updateOne to bypass any required-field validators on unrelated fields
        await User.updateOne(
          { _id: user._id },
          { googleId: user.googleId, profilePhoto: user.profilePhoto }
        );
      }

      return done(null, user);
    } catch (error) {
      return done(error, null);
    }
  }
));

passport.serializeUser((user, done) => {
  done(null, user.id);
});

passport.deserializeUser(async (id, done) => {
  try {
    const user = await User.findById(id);
    done(null, user);
  } catch (error) {
    done(error, null);
  }
});

module.exports = passport;
