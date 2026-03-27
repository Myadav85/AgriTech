const express = require('express');
const router = express.Router();
const Crop = require('../models/Crop');
const Order = require('../models/Order');
const DiseaseReport = require('../models/DiseaseReport');
const Consultation = require('../models/Consultation');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');
const axios = require('axios');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy');
const { generateAgoraToken } = require('../utils/agora');
const { validateCropImage } = require('../utils/plantValidator');
const { getPlantHealth } = require('../utils/diseaseDetector');
const fs = require('fs');
const path = require('path');

const farmerOnly = [authenticate, authorize('farmer')];

// GET /api/farmer/dashboard
router.get('/dashboard', ...farmerOnly, async (req, res, next) => {
  try {
    const farmerId = req.user._id;
    const [totalCrops, soldCrops, orders, diseaseReports, consultations] = await Promise.all([
      Crop.countDocuments({ farmer: farmerId }),
      Crop.countDocuments({ farmer: farmerId, status: 'sold' }),
      Order.find({ farmer: farmerId }).sort('-createdAt').limit(5).populate('buyer', 'name'),
      DiseaseReport.countDocuments({ farmer: farmerId }),
      Consultation.countDocuments({ farmer: farmerId })
    ]);
    const upcomingConsultations = await Consultation.find({ farmer: farmerId, status: 'accepted', scheduledAt: { $gte: new Date() } })
      .sort('scheduledAt')
      .limit(3)
      .populate('expert', 'name specialization profilePhoto');
    const revenue = await Order.aggregate([
      { $match: { farmer: farmerId, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    res.json({ success: true, data: { totalCrops, soldCrops, revenue: revenue[0]?.total || 0, diseaseReports, consultations, recentOrders: orders, upcomingConsultations } });
  } catch (error) { next(error); }
});

// POST /api/farmer/crops
router.post('/crops', ...farmerOnly, upload.array('images', 5), async (req, res, next) => {
  try {
    const { cropType, variety, quantity, unit, price, description, location, harvestDate, isOrganic } = req.body;

    // Plant.id image validation — verify crop image matches entered crop type
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const validation = await validateCropImage(file.path, cropType);
        if (!validation.isValid) {
          req.files.forEach(f => fs.existsSync(f.path) && fs.unlinkSync(f.path));
          return res.status(400).json({
            success: false,
            message: `Image Verification Failed: ${validation.reason}`,
            plantIdResult: validation
          });
        }
      }
    }

    const imageUploads = req.files ? await Promise.all(req.files.map(f => uploadToCloudinary(f.path, 'agritech/crops'))) : [];
    const crop = await Crop.create({
      farmer: req.user._id, cropType, variety, quantity, unit, price,
      description, location: typeof location === 'string' ? JSON.parse(location) : location,
      harvestDate, isOrganic, images: imageUploads
    });
    res.status(201).json({ success: true, message: 'Crop listed successfully', data: { crop } });
  } catch (error) { next(error); }
});

// GET /api/farmer/crops
router.get('/crops', ...farmerOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { farmer: req.user._id };
    if (status) query.status = status;
    const crops = await Crop.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit));
    const total = await Crop.countDocuments(query);
    res.json({ success: true, data: { crops, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

// GET /api/farmer/crops/:id
router.get('/crops/:id', ...farmerOnly, async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, data: { crop } });
  } catch (error) { next(error); }
});

// PUT /api/farmer/crops/:id
router.put('/crops/:id', ...farmerOnly, upload.array('images', 5), async (req, res, next) => {
  try {
    const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    if (crop.status === 'sold') return res.status(400).json({ success: false, message: 'Cannot edit sold crop' });

    // Plant.id image validation for new uploads
    if (req.files && req.files.length > 0) {
      const targetCropType = req.body.cropType || crop.cropType;
      for (const file of req.files) {
        const validation = await validateCropImage(file.path, targetCropType);
        if (!validation.isValid) {
          req.files.forEach(f => fs.existsSync(f.path) && fs.unlinkSync(f.path));
          return res.status(400).json({
            success: false,
            message: `Image Verification Failed: ${validation.reason}`,
            plantIdResult: validation
          });
        }
      }
    }

    const newImages = req.files ? await Promise.all(req.files.map(f => uploadToCloudinary(f.path, 'agritech/crops'))) : [];
    const { location, ...rest } = req.body;
    const updates = { ...rest, status: 'pending' };
    if (location) updates.location = typeof location === 'string' ? JSON.parse(location) : location;
    if (newImages.length) updates.images = [...crop.images, ...newImages];
    Object.assign(crop, updates);
    await crop.save();
    res.json({ success: true, message: 'Crop updated', data: { crop } });
  } catch (error) { next(error); }
});

// DELETE /api/farmer/crops/:id
router.delete('/crops/:id', ...farmerOnly, async (req, res, next) => {
  try {
    const crop = await Crop.findOneAndDelete({ _id: req.params.id, farmer: req.user._id, status: { $nin: ['sold'] } });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found or cannot be deleted' });
    res.json({ success: true, message: 'Crop deleted' });
  } catch (error) { next(error); }
});

// GET /api/farmer/orders
router.get('/orders', ...farmerOnly, async (req, res, next) => {
  try {
    const orders = await Order.find({ farmer: req.user._id }).sort('-createdAt').populate('buyer', 'name mobile').populate('crop', 'cropType images');
    res.json({ success: true, data: { orders } });
  } catch (error) { next(error); }
});

router.post('/disease-detect', ...farmerOnly, upload.single('image'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Image is required' });
    }
    
    // Cloudinary upload
    const imageData = await uploadToCloudinary(req.file.path, 'agritech/disease');

    // Call Plant.id Health API
    const mlResult = await getPlantHealth(req.file.path);

    const report = await DiseaseReport.create({ 
      farmer: req.user._id, 
      image: imageData, 
      cropType: req.body.cropType || 'Unknown', 
      ...mlResult 
    });

    // Clean up temp file
    try { fs.unlinkSync(req.file.path); } catch (e) {}

    res.status(201).json({ success: true, data: { report } });
  } catch (error) {
    console.error('❌ Disease detection error:', error.message);
    next(error);
  }
});

// GET /api/farmer/disease-history
router.get('/disease-history', ...farmerOnly, async (req, res, next) => {
  try {
    const { cropType, page = 1, limit = 10 } = req.query;
    const query = { farmer: req.user._id };
    if (cropType) query.cropType = cropType;
    const reports = await DiseaseReport.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit));
    const total = await DiseaseReport.countDocuments(query);
    res.json({ success: true, data: { reports, total } });
  } catch (error) { next(error); }
});

// GET /api/farmer/experts
router.get('/experts', authenticate, async (req, res, next) => {
  try {
    const { specialization, minRating, page = 1, limit = 12 } = req.query;
    const query = { role: 'expert', isVerified: true, isBlocked: false };
    if (specialization) query.specialization = new RegExp(specialization, 'i');
    if (minRating) query.rating = { $gte: Number(minRating) };
    const experts = await User.find(query).select('name specialization experience rating totalRatings consultationFee profilePhoto location').skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, data: { experts, total } });
  } catch (error) { next(error); }
});

// POST /api/farmer/consultations/book/init
router.post('/consultations/book/init', ...farmerOnly, async (req, res, next) => {
  try {
    const { expert, topic, description, scheduledAt, mode } = req.body;
    const expertUser = await User.findOne({ _id: expert, role: 'expert', isVerified: true });
    if (!expertUser) return res.status(404).json({ success: false, message: 'Expert not found' });

    const roomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const agoraToken = (mode === 'video' || mode === 'both') ? generateAgoraToken(roomId) : '';

    // Create consultation as Pending first
    const consultation = await Consultation.create({
      farmer: req.user._id, expert, topic, description,
      scheduledAt: new Date(scheduledAt), mode, fee: expertUser.consultationFee,
      roomId, paymentStatus: 'pending', status: 'pending', 
      duration: expertUser.availability?.slotDuration || 30,
      agoraToken
    });

    if (expertUser.consultationFee === 0) {
      consultation.status = 'confirmed';
      consultation.paymentStatus = 'waived';
      await consultation.save();
      return res.json({ success: true, data: { isFree: true, consultation } });
    }

    // Create Stripe Checkout Session
    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      client_reference_id: consultation._id.toString(),
      line_items: [{
        price_data: {
          currency: 'inr',
          product_data: { name: `Consultation with Dr. ${expertUser.name}` },
          unit_amount: expertUser.consultationFee * 100, // paise
        },
        quantity: 1,
      }],
      mode: 'payment',
      success_url: `${process.env.FRONTEND_URL || 'http://localhost:5175'}/farmer/consult-expert?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL || 'http://localhost:5175'}/farmer/consult-expert?payment=cancelled`,
    });

    res.json({ success: true, data: { isFree: false, url: session.url } });
  } catch (error) { next(error); }
});

// POST /api/farmer/consultations/book/verify
router.post('/consultations/book/verify', ...farmerOnly, async (req, res, next) => {
  try {
    const { session_id } = req.body;
    if (!session_id) return res.status(400).json({ success: false, message: 'Session ID missing' });

    let session;
    try {
      session = await stripe.checkout.sessions.retrieve(session_id);
    } catch (e) {
      if (process.env.NODE_ENV !== 'development') return res.status(400).json({ success: false, message: 'Invalid session' });
      session = { payment_status: 'paid', payment_intent: 'dummy_123', client_reference_id: req.body.consultation_id_dummy };
    }

    if (session.payment_status !== 'paid' && process.env.NODE_ENV !== 'development') {
      return res.status(400).json({ success: false, message: 'Payment not completed' });
    }

    const consultation = await Consultation.findById(session.client_reference_id);
    if (!consultation || consultation.farmer.toString() !== req.user._id.toString()) {
       return res.status(404).json({ success: false, message: 'Consultation not found for this payment' });
    }

    consultation.paymentStatus = 'paid';
    consultation.status = 'confirmed';
    consultation.paymentId = session.payment_intent || session.id;
    await consultation.save();

    res.json({ success: true, message: 'Payment verified successfully', data: { consultation } });
  } catch (error) { next(error); }
});

// GET /api/farmer/consultations
router.get('/consultations', ...farmerOnly, async (req, res, next) => {
  try {
    const consultations = await Consultation.find({ farmer: req.user._id })
      .sort('-scheduledAt')
      .populate('expert', 'name specialization profilePhoto consultationFee');
    res.json({ success: true, data: { consultations } });
  } catch (error) { next(error); }
});

// PUT /api/farmer/profile
router.put('/profile', authenticate, authorize('farmer', 'expert'), upload.single('profilePhoto'), async (req, res, next) => {
  try {
    const { name, email, language, location, specialization, experience, consultationFee, bankDetails } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (email) user.email = email;
    if (language) user.language = language;
    if (location) user.location = typeof location === 'string' ? JSON.parse(location) : location;
    if (specialization) user.specialization = specialization;
    if (experience) user.experience = Number(experience);
    if (consultationFee) user.consultationFee = Number(consultationFee);
    if (bankDetails) user.bankDetails = typeof bankDetails === 'string' ? JSON.parse(bankDetails) : bankDetails;
    
    if (req.file) {
      const img = await uploadToCloudinary(req.file.path, 'agritech/profiles');
      user.profilePhoto = img.url;
    }
    await user.save();
    res.json({ success: true, message: 'Profile updated', data: { user } });
  } catch (error) { next(error); }
});

module.exports = router;
