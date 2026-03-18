const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  buyer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  crop: { type: mongoose.Schema.Types.ObjectId, ref: 'Crop', required: true },
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  quantity: { type: Number, required: true, min: 1 },
  pricePerUnit: { type: Number, required: true },
  totalPrice: { type: Number, required: true },
  paymentStatus: {
    type: String,
    enum: ['pending', 'paid', 'failed', 'refunded'],
    default: 'pending'
  },
  paymentMethod: {
    type: String,
    enum: ['upi', 'netbanking', 'cod', 'card'],
    default: 'cod'
  },
  paymentId: { type: String, default: '' },
  deliveryStatus: {
    type: String,
    enum: ['placed', 'confirmed', 'shipped', 'delivered', 'cancelled'],
    default: 'placed'
  },
  deliveryAddress: {
    name: String,
    mobile: String,
    address: String,
    city: String,
    state: String,
    pincode: String
  },
  invoiceNumber: { type: String, unique: true },
  notes: { type: String, default: '' },
  cancelledBy: { type: String, enum: ['buyer', 'farmer', 'admin', null], default: null },
  cancelReason: { type: String, default: '' }
}, { timestamps: true });

// Auto-generate invoice number
orderSchema.pre('save', function (next) {
  if (!this.invoiceNumber) {
    this.invoiceNumber = `AGR-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
  }
  next();
});

module.exports = mongoose.model('Order', orderSchema);
