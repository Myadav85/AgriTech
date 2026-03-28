const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/expertController');
const { authenticate, authorize } = require('../middleware/auth');
const { uploadLimiter } = require('../middleware/rateLimiter');
const upload = require('../middleware/upload');

const expertOnly = [authenticate, authorize('expert')];

router.get('/dashboard',                         ...expertOnly, ctrl.getDashboard);
router.get('/consultations',                     ...expertOnly, ctrl.getConsultations);
router.put('/consultations/:id',                 ...expertOnly, ctrl.updateConsultation);
router.put('/profile',                           ...expertOnly, ctrl.updateProfile);
router.post('/consultations/:id/prescription',   ...expertOnly, uploadLimiter, upload.single('prescription'), ctrl.uploadPrescription);

module.exports = router;
