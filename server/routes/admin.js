const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/upload');

const adminOnly = [authenticate, authorize('admin')];

// Dashboard
router.get('/dashboard', ...adminOnly, ctrl.getDashboard);

// Crop moderation
router.get('/crops/pending',         ...adminOnly, ctrl.getPendingCrops);
router.put('/crops/:id/approve',     ...adminOnly, ctrl.approveCrop);
router.put('/crops/:id/reject',      ...adminOnly, ctrl.rejectCrop);

// User management
router.get('/users',                 ...adminOnly, ctrl.getUsers);
router.put('/users/:id/verify',      ...adminOnly, ctrl.verifyUser);
router.put('/users/:id/block',       ...adminOnly, ctrl.toggleBlockUser);

// Fertilizer management
router.post('/fertilizers',          ...adminOnly, uploadLimiter, upload.array('images', 5), ctrl.createFertilizer);
router.put('/fertilizers/:id',       ...adminOnly, ctrl.updateFertilizer);
router.delete('/fertilizers/:id',    ...adminOnly, ctrl.deleteFertilizer);

module.exports = router;
