const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  sender: { type: String, enum: ['farmer', 'expert'], required: true },
  content: { type: String, required: true },
  type: { type: String, enum: ['text', 'file', 'image'], default: 'text' },
  fileUrl: { type: String, default: '' },
  sentAt: { type: Date, default: Date.now }
});

const consultationSchema = new mongoose.Schema({
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  expert: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  topic: { type: String, required: true },
  description: { type: String, default: '' },
  scheduledAt: { type: Date, required: true },
  duration: { type: Number, default: 30 }, // minutes
  status: {
    type: String,
    enum: ['pending', 'accepted', 'confirmed', 'ongoing', 'rejected', 'completed', 'cancelled'],
    default: 'pending'
  },
  rejectionReason: { type: String, default: '' },
  mode: { type: String, enum: ['chat', 'video', 'both'], default: 'chat' },
  roomId: { type: String, default: '' },
  chatHistory: [messageSchema],
  videoCallLink: { type: String, default: '' },
  prescription: {
    fileUrl: { type: String, default: '' },
    notes: { type: String, default: '' },
    uploadedAt: Date
  },
  fee: { type: Number, default: 0 },
  paymentId: { type: String, default: '' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'failed', 'refunded', 'waived'], default: 'pending' },
  agoraToken: { type: String, default: '' },
  farmerRating: { type: Number, min: 1, max: 5 },
  farmerReview: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Consultation', consultationSchema);
