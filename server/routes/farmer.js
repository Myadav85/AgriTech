const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/farmerController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');
const validate = require('../middleware/validate');
const cropValidator = require('../validators/cropValidator');
const consultationValidator = require('../validators/consultationValidator');
const upload = require('../middleware/upload');

const farmerOnly = [authenticate, authorize('farmer')];

// Dashboard
router.get('/dashboard', ...farmerOnly, ctrl.getDashboard);

// Crops (CRUD)
router.get('/crops',     ...farmerOnly, ctrl.getCrops);
router.get('/crops/:id', ...farmerOnly, ctrl.getCropById);
router.post('/crops',    ...farmerOnly, uploadLimiter, upload.array('images', 5), cropValidator.createCrop, validate, ctrl.createCrop);
router.put('/crops/:id', ...farmerOnly, uploadLimiter, upload.array('images', 5), cropValidator.updateCrop, validate, ctrl.updateCrop);
router.delete('/crops/:id', ...farmerOnly, ctrl.deleteCrop);

// Orders
router.get('/orders', ...farmerOnly, ctrl.getOrders);

// Disease detection & history
router.post('/disease-detect',  ...farmerOnly, uploadLimiter, upload.single('image'), ctrl.detectDisease);
router.get('/disease-history',  ...farmerOnly, ctrl.getDiseaseHistory);

// Experts
router.get('/experts', authenticate, ctrl.getExperts);

// Consultations
router.post('/consultations/book/init',   ...farmerOnly, consultationValidator.bookConsultation, validate, ctrl.bookConsultationInit);
router.post('/consultations/book/verify', ...farmerOnly, ctrl.bookConsultationVerify);
router.get('/consultations',              ...farmerOnly, ctrl.getConsultations);

// Profile
router.put('/profile', authenticate, authorize('farmer', 'expert'), uploadLimiter, upload.single('profilePhoto'), ctrl.updateProfile);

module.exports = router;
