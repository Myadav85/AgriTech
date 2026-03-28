const mongoose = require('mongoose');

const weatherAlertSchema = new mongoose.Schema({
  state: { type: String, required: true, index: true },
  district: { type: String, default: '' },
  alertType: {
    type: String,
    enum: ['rain', 'drought', 'frost', 'heatwave', 'flood', 'storm', 'pest', 'general'],
    required: true
  },
  severity: {
    type: String,
    enum: ['low', 'moderate', 'high', 'severe'],
    default: 'moderate'
  },
  title: { type: String, required: true },
  message: { type: String, required: true },
  recommendation: { type: String, default: '' },          // Farming action advice
  validFrom: { type: Date, default: Date.now },
  validUntil: { type: Date, required: true, index: true },
  isActive: { type: Boolean, default: true }
}, { timestamps: true });

// Compound index: fetch active alerts for a state
weatherAlertSchema.index({ state: 1, isActive: 1, validUntil: 1 });

module.exports = mongoose.model('WeatherAlert', weatherAlertSchema);
