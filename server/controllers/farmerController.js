const Crop = require('../models/Crop');
const Order = require('../models/Order');
const DiseaseReport = require('../models/DiseaseReport');
const Consultation = require('../models/Consultation');
const User = require('../models/User');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY || 'sk_test_dummy');
const { generateAgoraToken } = require('../utils/agora');
const { getPlantHealth } = require('../utils/diseaseDetector');
const { uploadToCloudinary } = require('../utils/cloudinary');
const { validateAndUploadImages, cleanupTempFile } = require('../services/cropService');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/farmer/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const farmerId = req.user._id;
  const [totalCrops, soldCrops, orders, diseaseReports, consultations] = await Promise.all([
    Crop.countDocuments({ farmer: farmerId }),
    Crop.countDocuments({ farmer: farmerId, status: 'sold' }),
    Order.find({ farmer: farmerId }).sort('-createdAt').limit(5).populate('buyer', 'name'),
    DiseaseReport.countDocuments({ farmer: farmerId }),
    Consultation.countDocuments({ farmer: farmerId })
  ]);
  const upcomingConsultations = await Consultation.find({
    farmer: farmerId, status: 'accepted', scheduledAt: { $gte: new Date() }
  }).sort('scheduledAt').limit(3).populate('expert', 'name specialization profilePhoto');

  const revenue = await Order.aggregate([
    { $match: { farmer: farmerId, paymentStatus: 'paid' } },
    { $group: { _id: null, total: { $sum: '$totalPrice' } } }
  ]);

  res.json({ success: true, data: { totalCrops, soldCrops, revenue: revenue[0]?.total || 0, diseaseReports, consultations, recentOrders: orders, upcomingConsultations } });
});

// GET /api/farmer/crops
exports.getCrops = asyncHandler(async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const query = { farmer: req.user._id };
  if (status) query.status = status;
  const [crops, total] = await Promise.all([
    Crop.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit)),
    Crop.countDocuments(query)
  ]);
  res.json({ success: true, data: { crops, total, page: Number(page), pages: Math.ceil(total / limit) } });
});

// GET /api/farmer/crops/:id
exports.getCropById = asyncHandler(async (req, res) => {
  const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
  res.json({ success: true, data: { crop } });
});

// POST /api/farmer/crops
exports.createCrop = asyncHandler(async (req, res) => {
  const { cropType, variety, quantity, unit, price, description, location, harvestDate, isOrganic } = req.body;
  const imageUploads = await validateAndUploadImages(req.files, cropType, 'agritech/crops');
  const crop = await Crop.create({
    farmer: req.user._id, cropType, variety, quantity, unit, price,
    description, location: typeof location === 'string' ? JSON.parse(location) : location,
    harvestDate, isOrganic, images: imageUploads
  });
  res.status(201).json({ success: true, message: 'Crop listed successfully', data: { crop } });
});

// PUT /api/farmer/crops/:id
exports.updateCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findOne({ _id: req.params.id, farmer: req.user._id });
  if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
  if (crop.status === 'sold') return res.status(400).json({ success: false, message: 'Cannot edit sold crop' });

  const targetCropType = req.body.cropType || crop.cropType;
  const newImages = await validateAndUploadImages(req.files, targetCropType, 'agritech/crops');

  const { location, ...rest } = req.body;
  const updates = { ...rest, status: 'pending' };
  if (location) updates.location = typeof location === 'string' ? JSON.parse(location) : location;
  if (newImages.length) updates.images = [...crop.images, ...newImages];
  Object.assign(crop, updates);
  await crop.save();
  res.json({ success: true, message: 'Crop updated', data: { crop } });
});

// DELETE /api/farmer/crops/:id
exports.deleteCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findOneAndDelete({ _id: req.params.id, farmer: req.user._id, status: { $nin: ['sold'] } });
  if (!crop) return res.status(404).json({ success: false, message: 'Crop not found or cannot be deleted' });
  res.json({ success: true, message: 'Crop deleted' });
});

// GET /api/farmer/orders
exports.getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ farmer: req.user._id })
    .sort('-createdAt')
    .populate('buyer', 'name mobile')
    .populate('crop', 'cropType images');
  res.json({ success: true, data: { orders } });
});

// POST /api/farmer/disease-detect
exports.detectDisease = asyncHandler(async (req, res) => {
  if (!req.file) return res.status(400).json({ success: false, message: 'Image is required' });

  const imageData = await uploadToCloudinary(req.file.path, 'agritech/disease');
  const mlResult = await getPlantHealth(req.file.path);
  const report = await DiseaseReport.create({
    farmer: req.user._id, image: imageData,
    cropType: req.body.cropType || 'Unknown', ...mlResult
  });
  cleanupTempFile(req.file.path);
  res.status(201).json({ success: true, data: { report } });
});

// GET /api/farmer/disease-history
exports.getDiseaseHistory = asyncHandler(async (req, res) => {
  const { cropType, page = 1, limit = 10 } = req.query;
  const query = { farmer: req.user._id };
  if (cropType) query.cropType = cropType;
  const [reports, total] = await Promise.all([
    DiseaseReport.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit)),
    DiseaseReport.countDocuments(query)
  ]);
  res.json({ success: true, data: { reports, total } });
});

// GET /api/farmer/experts
exports.getExperts = asyncHandler(async (req, res) => {
  const { specialization, minRating, page = 1, limit = 12 } = req.query;
  const query = { role: 'expert', isVerified: true, isBlocked: false };
  if (specialization) query.specialization = new RegExp(specialization, 'i');
  if (minRating) query.rating = { $gte: Number(minRating) };
  const [experts, total] = await Promise.all([
    User.find(query)
      .select('name specialization experience rating totalRatings consultationFee profilePhoto location')
      .skip((page - 1) * limit).limit(Number(limit)),
    User.countDocuments(query)
  ]);
  res.json({ success: true, data: { experts, total } });
});

// POST /api/farmer/consultations/book/init
exports.bookConsultationInit = asyncHandler(async (req, res) => {
  const { expert, topic, description, scheduledAt, mode } = req.body;
  const expertUser = await User.findOne({ _id: expert, role: 'expert', isVerified: true });
  if (!expertUser) return res.status(404).json({ success: false, message: 'Expert not found' });

  const roomId = `room-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  const agoraToken = (mode === 'video' || mode === 'both') ? generateAgoraToken(roomId) : '';

  const consultation = await Consultation.create({
    farmer: req.user._id, expert, topic, description,
    scheduledAt: new Date(scheduledAt), mode, fee: expertUser.consultationFee,
    roomId, paymentStatus: 'pending', status: 'pending',
    duration: expertUser.availability?.slotDuration || 30, agoraToken
  });

  if (expertUser.consultationFee === 0) {
    consultation.status = 'confirmed';
    consultation.paymentStatus = 'waived';
    await consultation.save();
    return res.json({ success: true, data: { isFree: true, consultation } });
  }

  const session = await stripe.checkout.sessions.create({
    payment_method_types: ['card'],
    client_reference_id: consultation._id.toString(),
    line_items: [{
      price_data: {
        currency: 'inr',
        product_data: { name: `Consultation with Dr. ${expertUser.name}` },
        unit_amount: expertUser.consultationFee * 100,
      },
      quantity: 1,
    }],
    mode: 'payment',
    success_url: `${process.env.FRONTEND_URL}/farmer/consult-expert?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.FRONTEND_URL}/farmer/consult-expert?payment=cancelled`,
  });

  res.json({ success: true, data: { isFree: false, url: session.url } });
});

// POST /api/farmer/consultations/book/verify
exports.bookConsultationVerify = asyncHandler(async (req, res) => {
  const { session_id } = req.body;
  if (!session_id) return res.status(400).json({ success: false, message: 'Session ID missing' });

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(session_id);
  } catch {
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
});

// GET /api/farmer/consultations
exports.getConsultations = asyncHandler(async (req, res) => {
  const consultations = await Consultation.find({ farmer: req.user._id })
    .sort('-scheduledAt')
    .populate('expert', 'name specialization profilePhoto consultationFee');
  res.json({ success: true, data: { consultations } });
});

// PUT /api/farmer/profile
exports.updateProfile = asyncHandler(async (req, res) => {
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
});
