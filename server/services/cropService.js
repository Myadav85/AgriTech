const { uploadToCloudinary } = require('../utils/cloudinary');
const { validateCropImage } = require('../utils/plantValidator');
const fs = require('fs');

const validateAndUploadImages = async (files, cropType, folder = 'agritech/crops') => {
  if (!files || files.length === 0) return [];
  for (const file of files) {
    const validation = await validateCropImage(file.path, cropType);
    if (!validation.isValid) {
      files.forEach(f => { try { if (fs.existsSync(f.path)) fs.unlinkSync(f.path); } catch {} });
      const err = new Error(`Image Verification Failed: ${validation.reason}`);
      err.statusCode = 400;
      err.plantIdResult = validation;
      throw err;
    }
  }
  return await Promise.all(files.map(f => uploadToCloudinary(f.path, folder)));
};

const cleanupTempFile = (filePath) => {
  try { if (fs.existsSync(filePath)) fs.unlinkSync(filePath); } catch {}
};

module.exports = { validateAndUploadImages, cleanupTempFile };
