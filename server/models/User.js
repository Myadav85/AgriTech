const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  mobile: {
    type: String,
    unique: true,
    sparse: true,
    trim: true,
    match: [/^(\+91|91)?[6-9]\d{9}$/, 'Please provide a valid Indian mobile number']
  },
  email: {
    type: String,
    unique: true,
    sparse: true,
    lowercase: true,
    trim: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address']
  },
  googleId: { type: String, unique: true, sparse: true },
  password: { 
    type: String, 
    minlength: 6,
    validate: {
      validator: function(v) {
        // If the password starts with $2a$ or similar, it's likely already hashed
        if (v && v.startsWith('$2')) return true;
        return v && v.length <= 16;
      },
      message: 'Password cannot be longer than 16 characters'
    }
  },
  role: { type: String, enum: ['farmer', 'buyer', 'expert', 'admin', 'seller'], required: true },
  profilePhoto: { type: String, default: '' },
  language: { type: String, enum: ['en', 'hi', 'mr', 'gu', 'pa', 'ta', 'te', 'kn', 'bn', 'or'], default: 'en' },
  location: {
    state: { type: String, default: '' },
    district: { type: String, default: '' },
    village: { type: String, default: '' },
    pincode: { type: String, default: '' },
    coordinates: {
      lat: { type: Number },
      lng: { type: Number }
    }
  },
  bankDetails: {
    accountNumber: { type: String, default: '' },
    ifscCode: { type: String, default: '' },
    bankName: { type: String, default: '' },
    accountHolderName: { type: String, default: '' }
  },
  // Expert-specific fields
  specialization: { type: String, default: '' },
  experience: { type: Number, default: 0 },
  consultationFee: { type: Number, default: 0 },
  bio: { type: String, default: '' },           // ✅ Added: was written in routes but missing from schema
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  availability: {
    workingDays: { type: [Number], default: [1, 2, 3, 4, 5, 6] },
    startTime: { type: String, default: '09:00' },
    endTime: { type: String, default: '17:00' },
    slotDuration: { type: Number, default: 30 }
  },
  // Seller (Dukandar) specific fields
  shopName: { type: String, default: '' },
  shopAddress: { type: String, default: '' },
  shopContact: { type: String, default: '' },
  shopBanner: { type: String, default: '' },
  // Status fields
  isVerified: { type: Boolean, default: false },
  isBlocked: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  refreshToken: { type: String, default: '' }
}, { timestamps: true });

// ── Indexes ──────────────────────────────────────────────────────────────────
// Speeds up expert listing: GET /api/farmer/experts (role + isVerified + isBlocked)
userSchema.index({ role: 1, isVerified: 1, isBlocked: 1 });

// Ensure at least email or mobile is present (schema-level safety net)
userSchema.pre('validate', function (next) {
  if (!this.email && !this.mobile) {
    return next(new Error('Email ya Mobile number mein se ek dena zaroori hai.'));
  }
  next();
});

// Hash password before save
userSchema.pre('save', async function (next) {
  if (!this.isModified('password') || !this.password) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

// Remove sensitive fields from JSON output
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  delete obj.refreshToken;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
