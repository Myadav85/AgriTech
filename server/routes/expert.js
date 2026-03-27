const express = require('express');
const router = express.Router();
const Consultation = require('../models/Consultation');
const Order = require('../models/Order');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');

const expertOnly = [authenticate, authorize('expert')];

// GET /api/expert/dashboard
router.get('/dashboard', ...expertOnly, async (req, res, next) => {
  try {
    const expertId = req.user._id;
    const [pending, accepted, completed] = await Promise.all([
      Consultation.countDocuments({ expert: expertId, status: 'pending' }),
      Consultation.countDocuments({ expert: expertId, status: { $in: ['accepted', 'confirmed', 'ongoing'] } }),
      Consultation.countDocuments({ expert: expertId, status: 'completed' })
    ]);
    const upcoming = await Consultation.find({ expert: expertId, status: { $in: ['accepted', 'confirmed', 'ongoing'] }, scheduledAt: { $gte: new Date() } })
      .sort('scheduledAt').limit(5).populate('farmer', 'name mobile profilePhoto');
    const earnings = await Consultation.aggregate([
      { $match: { expert: expertId, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$fee' } } }
    ]);
    res.json({ success: true, data: { pending, accepted, completed, upcomingConsultations: upcoming, totalEarnings: earnings[0]?.total || 0, rating: req.user.rating, totalRatings: req.user.totalRatings } });
  } catch (error) { next(error); }
});

// GET /api/expert/consultations
router.get('/consultations', ...expertOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { expert: req.user._id };
    
    if (status === 'accepted') {
      query.status = { $in: ['accepted', 'confirmed', 'ongoing'] };
    } else if (status) {
      query.status = status;
    }
    
    const consultations = await Consultation.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit))
      .populate('farmer', 'name mobile profilePhoto location');
    const total = await Consultation.countDocuments(query);
    res.json({ success: true, data: { consultations, total } });
  } catch (error) { next(error); }
});

// PUT /api/expert/consultations/:id
router.put('/consultations/:id', ...expertOnly, async (req, res, next) => {
  try {
    const { action, rejectionReason } = req.body; // action: 'accept' | 'reject' | 'complete'
    const consultation = await Consultation.findOne({ _id: req.params.id, expert: req.user._id });
    if (!consultation) return res.status(404).json({ success: false, message: 'Consultation not found' });
    if (action === 'accept') consultation.status = 'accepted';
    else if (action === 'reject') { consultation.status = 'rejected'; consultation.rejectionReason = rejectionReason; }
    else if (action === 'complete') consultation.status = 'completed';
    await consultation.save();
    res.json({ success: true, message: `Consultation ${action}ed`, data: { consultation } });
  } catch (error) { next(error); }
});

// PUT /api/expert/profile
router.put('/profile', ...expertOnly, async (req, res, next) => {
  try {
    const { name, specialization, experience, consultationFee, bio, mobile, email, location } = req.body;
    const user = req.user;

    if (name) user.name = name.trim();
    if (specialization) user.specialization = specialization;
    if (experience !== undefined) user.experience = Number(experience);
    if (consultationFee !== undefined) user.consultationFee = Number(consultationFee);
    if (bio !== undefined) user.bio = bio;
    if (mobile) user.mobile = mobile.trim();
    if (email) user.email = email.trim().toLowerCase();
    if (location) {
      if (!user.location) user.location = {};
      if (location.state !== undefined) user.location.state = location.state;
      if (location.district !== undefined) user.location.district = location.district;
      if (location.village !== undefined) user.location.village = location.village;
    }

    // Auto-verify when profile is complete
    if (user.specialization && user.experience > 0) {
      user.isVerified = true;
    }

    await user.save();
    res.json({ success: true, message: 'Profile updated successfully', data: { user } });
  } catch (error) { next(error); }
});

// POST /api/expert/consultations/:id/prescription
router.post('/consultations/:id/prescription', ...expertOnly, upload.single('prescription'), async (req, res, next) => {
  try {
    const consultation = await Consultation.findOne({ _id: req.params.id, expert: req.user._id, status: 'completed' });
    if (!consultation) return res.status(404).json({ success: false, message: 'Consultation not found' });
    let fileUrl = '';
    if (req.file) {
      const uploaded = await uploadToCloudinary(req.file.path, 'agritech/prescriptions');
      fileUrl = uploaded.url;
    }
    consultation.prescription = { fileUrl, notes: req.body.notes, uploadedAt: new Date() };
    await consultation.save();
    res.json({ success: true, message: 'Prescription uploaded', data: { consultation } });
  } catch (error) { next(error); }
});

module.exports = router;
