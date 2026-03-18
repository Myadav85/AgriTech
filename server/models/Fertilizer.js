const mongoose = require('mongoose');

const fertilizerSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['fertilizer', 'pesticide', 'herbicide', 'seed', 'equipment', 'other'],
    required: true
  },
  subCategory: { type: String, default: '' },
  description: { type: String, required: true },
  images: [{ public_id: String, url: String }],
  govtPrice: { type: Number, default: 0 },
  marketPrice: { type: Number, required: true },
  unit: { type: String, default: 'kg' },
  stock: { type: Number, required: true, min: 0 },
  brand: { type: String, default: '' },
  manufacturer: { type: String, default: '' },
  specifications: [{
    key: String,
    value: String
  }],
  suitableCrops: [{ type: String }],
  applicationMethod: { type: String, default: '' },
  dosage: { type: String, default: '' },
  isAvailable: { type: Boolean, default: true },
  discount: { type: Number, default: 0, min: 0, max: 100 }, // percentage
  tags: [{ type: String }]
}, { timestamps: true });

fertilizerSchema.index({ name: 'text', description: 'text', brand: 'text' });

module.exports = mongoose.model('Fertilizer', fertilizerSchema);
