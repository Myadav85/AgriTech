const User = require('../models/User');
const Crop = require('../models/Crop');
const Order = require('../models/Order');
const Fertilizer = require('../models/Fertilizer');
const Consultation = require('../models/Consultation');
const { uploadToCloudinary } = require('../utils/cloudinary');
const asyncHandler = require('../middleware/asyncHandler');

// GET /api/admin/dashboard
exports.getDashboard = asyncHandler(async (req, res) => {
  const [totalUsers, pendingCrops, totalOrders, totalFertilizers] = await Promise.all([
    User.countDocuments(),
    Crop.countDocuments({ status: 'pending' }),
    Order.countDocuments(),
    Fertilizer.countDocuments()
  ]);
  const [usersByRole, revenue, recentActivity] = await Promise.all([
    User.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }]),
    Order.aggregate([{ $match: { paymentStatus: 'paid' } }, { $group: { _id: null, total: { $sum: '$totalPrice' } } }]),
    Order.find().sort('-createdAt').limit(10).populate('buyer', 'name').populate('crop', 'cropType')
  ]);
  res.json({ success: true, data: { totalUsers, pendingCrops, totalOrders, totalFertilizers, revenue: revenue[0]?.total || 0, usersByRole, recentActivity } });
});

// GET /api/admin/crops/pending
exports.getPendingCrops = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;
  const [crops, total] = await Promise.all([
    Crop.find({ status: 'pending' }).sort('createdAt').skip((page - 1) * limit).limit(Number(limit))
      .populate('farmer', 'name mobile location isVerified'),
    Crop.countDocuments({ status: 'pending' })
  ]);
  res.json({ success: true, data: { crops, total } });
});

// PUT /api/admin/crops/:id/approve
exports.approveCrop = asyncHandler(async (req, res) => {
  const crop = await Crop.findByIdAndUpdate(req.params.id, { status: 'approved', approvedBy: req.user._id }, { new: true });
  if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
  res.json({ success: true, message: 'Crop approved', data: { crop } });
});

// PUT /api/admin/crops/:id/reject
exports.rejectCrop = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const crop = await Crop.findByIdAndUpdate(req.params.id, { status: 'rejected', rejectionReason: reason, approvedBy: req.user._id }, { new: true });
  if (!crop) return res.status(404).json({ success: false, message: 'Crop not found' });
  res.json({ success: true, message: 'Crop rejected', data: { crop } });
});

// GET /api/admin/users
exports.getUsers = asyncHandler(async (req, res) => {
  const { role, isVerified, isBlocked, search, page = 1, limit = 20 } = req.query;
  const query = {};
  if (role) query.role = role;
  if (isVerified !== undefined) query.isVerified = isVerified === 'true';
  if (isBlocked !== undefined) query.isBlocked = isBlocked === 'true';
  if (search) query.$or = [{ name: new RegExp(search, 'i') }, { mobile: new RegExp(search, 'i') }, { email: new RegExp(search, 'i') }];

  const [users, total] = await Promise.all([
    User.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit)),
    User.countDocuments(query)
  ]);
  res.json({ success: true, data: { users, total, page: Number(page), pages: Math.ceil(total / limit) } });
});

// PUT /api/admin/users/:id/verify
exports.verifyUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, { isVerified: true }, { new: true });
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  res.json({ success: true, message: 'User verified', data: { user } });
});

// PUT /api/admin/users/:id/block
exports.toggleBlockUser = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ success: false, message: 'User not found' });
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ success: true, message: `User ${user.isBlocked ? 'blocked' : 'unblocked'}`, data: { user } });
});

// POST /api/admin/fertilizers
exports.createFertilizer = asyncHandler(async (req, res) => {
  const imageUploads = req.files ? await Promise.all(req.files.map(f => uploadToCloudinary(f.path, 'agritech/fertilizers'))) : [];
  const specs = req.body.specifications ? JSON.parse(req.body.specifications) : [];
  const fertilizer = await Fertilizer.create({ ...req.body, images: imageUploads, specifications: specs });
  res.status(201).json({ success: true, message: 'Fertilizer added', data: { fertilizer } });
});

// PUT /api/admin/fertilizers/:id
exports.updateFertilizer = asyncHandler(async (req, res) => {
  const fertilizer = await Fertilizer.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!fertilizer) return res.status(404).json({ success: false, message: 'Fertilizer not found' });
  res.json({ success: true, message: 'Fertilizer updated', data: { fertilizer } });
});

// DELETE /api/admin/fertilizers/:id
exports.deleteFertilizer = asyncHandler(async (req, res) => {
  const fertilizer = await Fertilizer.findByIdAndDelete(req.params.id);
  if (!fertilizer) return res.status(404).json({ success: false, message: 'Fertilizer not found' });
  res.json({ success: true, message: 'Fertilizer deleted' });
});
