const mongoose = require('mongoose');

const diseaseReportSchema = new mongoose.Schema({
  farmer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  image: {
    public_id: { type: String, required: true },
    url: { type: String, required: true }
  },
  cropType: { type: String, default: '' },
  detectedPlant: { type: String, default: '' },
  diseaseName: { type: String, required: true },
  confidence: { type: Number, min: 0, max: 100, required: true },
  severity: { type: String, enum: ['low', 'medium', 'high', 'critical'], default: 'medium' },
  remedies: [{ type: String }],
  organicRemedies: [{ type: String }],
  fertilizers: [{
    name: String,
    dosage: String,
    applicationMethod: String
  }],
  preventiveMeasures: [{ type: String }],
  isHealthy: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('DiseaseReport', diseaseReportSchema);
