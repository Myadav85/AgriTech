const express = require('express');
const router = express.Router();
const Crop = require('../models/Crop');
const Order = require('../models/Order');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');

const buyerOnly = [authenticate, authorize('buyer')];

// GET /api/buyer/dashboard
router.get('/dashboard', ...buyerOnly, async (req, res, next) => {
  try {
    const buyerId = req.user._id;
    const [totalOrders, pendingOrders, completedOrders] = await Promise.all([
      Order.countDocuments({ buyer: buyerId }),
      Order.countDocuments({ buyer: buyerId, deliveryStatus: { $in: ['placed', 'confirmed', 'shipped'] } }),
      Order.countDocuments({ buyer: buyerId, deliveryStatus: 'delivered' })
    ]);
    const recentOrders = await Order.find({ buyer: buyerId }).sort('-createdAt').limit(5)
      .populate('crop', 'cropType images price').populate('farmer', 'name mobile location');
    const spent = await Order.aggregate([
      { $match: { buyer: buyerId, paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    res.json({ success: true, data: { totalOrders, pendingOrders, completedOrders, totalSpent: spent[0]?.total || 0, recentOrders } });
  } catch (error) { next(error); }
});

// GET /api/buyer/crops
router.get('/crops', authenticate, async (req, res, next) => {
  try {
    const { cropType, minPrice, maxPrice, state, district, page = 1, limit = 12, sort = '-createdAt', organic } = req.query;
    const query = { status: 'approved' };
    if (cropType) query.cropType = new RegExp(cropType, 'i');
    if (minPrice || maxPrice) query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
    if (state) query['location.state'] = new RegExp(state, 'i');
    if (district) query['location.district'] = new RegExp(district, 'i');
    if (organic === 'true') query.isOrganic = true;
    const crops = await Crop.find(query).sort(sort).skip((page - 1) * limit).limit(Number(limit))
      .populate('farmer', 'name mobile rating location');
    const total = await Crop.countDocuments(query);
    res.json({ success: true, data: { crops, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

// GET /api/buyer/crops/:id
router.get('/crops/:id', authenticate, async (req, res, next) => {
  try {
    const crop = await Crop.findByIdAndUpdate(req.params.id, { $inc: { views: 1 } }, { new: true })
      .populate('farmer', 'name mobile email rating totalRatings location profilePhoto');
    if (!crop || crop.status !== 'approved') return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, data: { crop } });
  } catch (error) { next(error); }
});

// POST /api/buyer/orders
router.post('/orders', ...buyerOnly, async (req, res, next) => {
  try {
    const { cropId, quantity, paymentMethod, deliveryAddress } = req.body;
    const crop = await Crop.findOne({ _id: cropId, status: 'approved' });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    if (crop.quantity < quantity) return res.status(400).json({ success: false, message: 'Insufficient quantity' });
    const totalPrice = crop.price * quantity;
    const order = await Order.create({
      buyer: req.user._id, crop: cropId, farmer: crop.farmer,
      quantity, pricePerUnit: crop.price, totalPrice, paymentMethod, deliveryAddress
    });
    crop.quantity -= quantity;
    if (crop.quantity === 0) crop.status = 'sold';
    await crop.save();
    res.status(201).json({ success: true, message: 'Order placed successfully', data: { order } });
  } catch (error) { next(error); }
});

// GET /api/buyer/orders
router.get('/orders', ...buyerOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;
    const query = { buyer: req.user._id };
    if (status) query.deliveryStatus = status;
    const orders = await Order.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit))
      .populate('crop', 'cropType images').populate('farmer', 'name mobile');
    const total = await Order.countDocuments(query);
    res.json({ success: true, data: { orders, total } });
  } catch (error) { next(error); }
});

// PUT /api/buyer/profile
router.put('/profile', authenticate, authorize('buyer'), upload.single('profilePhoto'), async (req, res, next) => {
  try {
    const { name, email, language, location } = req.body;
    const user = await User.findById(req.user._id);
    if (name) user.name = name;
    if (email) user.email = email;
    if (language) user.language = language;
    if (location) user.location = typeof location === 'string' ? JSON.parse(location) : location;
    
    if (req.file) {
      const img = await uploadToCloudinary(req.file.path, 'agritech/profiles');
      user.profilePhoto = img.url;
    }
    await user.save();
    res.json({ success: true, message: 'Profile updated', data: { user } });
  } catch (error) { next(error); }
});

module.exports = router;
