const mongoose = require('mongoose');

const shopProductSchema = new mongoose.Schema({
  seller: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true, trim: true },
  category: {
    type: String,
    enum: ['fertilizer', 'pesticide', 'seed', 'equipment', 'herbicide', 'other'],
    required: true
  },
  price: { type: Number, required: true, min: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  unit: { type: String, default: 'kg' },
  unitValue: { type: Number },
  subUnit: { type: String },
  description: { type: String, required: true },
  images: [{ public_id: String, url: String }],
  isAvailable: { type: Boolean, default: true },
  discount: { type: Number, default: 0, min: 0, max: 100 },
  brand: { type: String, default: '' },
  tags: [{ type: String }]
}, { timestamps: true });

shopProductSchema.index({ name: 'text', description: 'text', brand: 'text' });
shopProductSchema.index({ seller: 1 });
shopProductSchema.index({ category: 1 });

module.exports = mongoose.model('ShopProduct', shopProductSchema);
