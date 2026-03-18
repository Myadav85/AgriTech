const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Crop = require('../models/Crop');
const Order = require('../models/Order');
const Fertilizer = require('../models/Fertilizer');
const Consultation = require('../models/Consultation');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const { uploadToCloudinary } = require('../utils/cloudinary');

const adminOnly = [authenticate, authorize('admin')];

// GET /api/admin/dashboard
router.get('/dashboard', ...adminOnly, async (req, res, next) => {
  try {
    const [totalUsers, pendingCrops, totalOrders, totalFertilizers] = await Promise.all([
      User.countDocuments(),
      Crop.countDocuments({ status: 'pending' }),
      Order.countDocuments(),
      Fertilizer.countDocuments()
    ]);
    const usersByRole = await User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]);
    const revenue = await Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, total: { $sum: '$totalPrice' } } }
    ]);
    const recentActivity = await Order.find().sort('-createdAt').limit(10)
      .populate('buyer', 'name').populate('crop', 'cropType');
    res.json({ success: true, data: { totalUsers, pendingCrops, totalOrders, totalFertilizers, revenue: revenue[0]?.total || 0, usersByRole, recentActivity } });
  } catch (error) { next(error); }
});

// GET /api/admin/crops/pending
router.get('/crops/pending', ...adminOnly, async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const crops = await Crop.find({ status: 'pending' }).sort('createdAt').skip((page - 1) * limit).limit(Number(limit))
      .populate('farmer', 'name mobile location isVerified');
    const total = await Crop.countDocuments({ status: 'pending' });
    res.json({ success: true, data: { crops, total } });
  } catch (error) { next(error); }
});

// PUT /api/admin/crops/:id/approve
router.put('/crops/:id/approve', ...adminOnly, async (req, res, next) => {
  try {
    const crop = await Crop.findByIdAndUpdate(req.params.id, { status: 'approved', approvedBy: req.user._id }, { new: true });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, message: 'Crop approved', data: { crop } });
  } catch (error) { next(error); }
});

// PUT /api/admin/crops/:id/reject
router.put('/crops/:id/reject', ...adminOnly, async (req, res, next) => {
  try {
    const { reason } = req.body;
    const crop = await Crop.findByIdAndUpdate(req.params.id, { status: 'rejected', rejectionReason: reason, approvedBy: req.user._id }, { new: true });
    if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
    res.json({ success: true, message: 'Crop rejected', data: { crop } });
  } catch (error) { next(error); }
});

// GET /api/admin/users
router.get('/users', ...adminOnly, async (req, res, next) => {
  try {
    const { role, isVerified, isBlocked, search, page = 1, limit = 20 } = req.query;
    const query = {};
    if (role) query.role = role;
    if (isVerified !== undefined) query.isVerified = isVerified === 'true';
    if (isBlocked !== undefined) query.isBlocked = isBlocked === 'true';
    if (search) query.$or = [{ name: new RegExp(search, 'i') }, { mobile: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];
    const users = await User.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit));
    const total = await User.countDocuments(query);
    res.json({ success: true, data: { users, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

// PUT /api/admin/users/:id/verify
router.put('/users/:id/verify', ...adminOnly, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    res.json({ success: true, message: 'User verified', data: { user } });
  } catch (error) { next(error); }
});

// PUT /api/admin/users/:id/block
router.put('/users/:id/block', ...adminOnly, async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    user.isBlocked = !user.isBlocked;
    await user.save();
    res.json({ success: true, message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, data: { user } });
  } catch (error) { next(error); }
});

// POST /api/admin/fertilizers
router.post('/fertilizers', ...adminOnly, upload.array('images', 5), async (req, res, next) => {
  try {
    const imageUploads = req.files ? await Promise.all(req.files.map(f => uploadToCloudinary(f.path, 'agritech/fertilizers'))) : [];
    const specs = req.body.specifications ? JSON.parse(req.body.specifications) : [];
    const fertilizer = await Fertilizer.create({ ...req.body, images: imageUploads, specifications: specs });
    res.status(201).json({ success: true, message: 'Fertilizer added', data: { fertilizer } });
  } catch (error) { next(error); }
});

// PUT /api/admin/fertilizers/:id
router.put('/fertilizers/:id', ...adminOnly, async (req, res, next) => {
  try {
    const fertilizer = await Fertilizer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!fertilizer) return res.status(404).json({ success: false, message: 'Fertilizer not found' });
    res.json({ success: true, message: 'Fertilizer updated', data: { fertilizer } });
  } catch (error) { next(error); }
});

// DELETE /api/admin/fertilizers/:id
router.delete('/fertilizers/:id', ...adminOnly, async (req, res, next) => {
  try {
    const fertilizer = await Fertilizer.findByIdAndDelete(req.params.id);
    if (!fertilizer) return res.status(404).json({ success: false, message: 'Fertilizer not found' });
    res.json({ success: true, message: 'Fertilizer deleted' });
  } catch (error) { next(error); }
});

module.exports = router;
