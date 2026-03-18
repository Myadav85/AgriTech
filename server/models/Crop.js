const mongoose = require('mongoose');

const cropSchema = new mongoose.Schema({
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  cropType: { type: String, required: true, trim: true },
  variety: { type: String, trim: true, default: '' },
  quantity: { type: Number, required: true, min: 1 },
  unit: { type: String, enum: ['kg', 'quintal', 'ton', 'litre'], default: 'kg' },
  price: { type: Number, required: true, min: 0 },
  mspPrice: { type: Number, default: 0 },
  images: [{ public_id: String, url: String }],
  description: { type: String, default: '' },
  location: {
    state: { type: String, required: true },
    district: { type: String, required: true },
    village: { type: String, default: '' },
    pincode: { type: String, default: '' }
  },
  harvestDate: { type: Date },
  availableFrom: { type: Date, default: Date.now },
  availableTill: { type: Date },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'sold', 'expired'],
    default: 'pending'
  },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectionReason: { type: String, default: '' },
  isOrganic: { type: Boolean, default: false },
  views: { type: Number, default: 0 }
}, { timestamps: true });

// Text index for search
cropSchema.index({ cropType: 'text', description: 'text' });

module.exports = mongoose.model('Crop', cropSchema);
