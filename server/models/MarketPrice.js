const mongoose = require('mongoose');

const marketPriceSchema = new mongoose.Schema({
  cropType: {
    type: String,
    required: true,
    trim: true,
    index: true
  },
  market: { type: String, required: true, trim: true },   // e.g. "Azadpur Mandi"
  state: { type: String, required: true, index: true },
  district: { type: String, default: '' },
  pricePerQuintal: { type: Number, required: true, min: 0 }, // Price in INR per quintal
  minPrice: { type: Number, default: 0 },
  maxPrice: { type: Number, default: 0 },
  modalPrice: { type: Number, default: 0 },               // Most common transaction price
  unit: { type: String, default: 'quintal' },
  date: { type: Date, required: true, index: true },
  source: { type: String, default: 'manual' }             // 'agmarknet_api', 'manual', etc.
}, { timestamps: true });

// Compound index: find price for a crop in a state on a date
marketPriceSchema.index({ cropType: 1, state: 1, date: -1 });

module.exports = mongoose.model('MarketPrice', marketPriceSchema);
