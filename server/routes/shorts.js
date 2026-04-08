const express = require('express');
const router = express.Router();
const Short = require('../models/Short');
const { authenticate } = require('../middleware/auth');
const uploadVideo = require('../middleware/uploadVideo');
const { uploadToCloudinary, uploadVideoToCloudinary, deleteVideoFromCloudinary } = require('../utils/cloudinary');
const { checkAgriculturalContent } = require('../utils/aiModerator');
const fs = require('fs');

// GET /api/shorts - Get feed (random or latest shorts)
router.get('/', authenticate, async (req, res, next) => {
  try {
    const shorts = await Short.find()
      .populate('author', 'name profilePhoto role')
      .sort('-createdAt')
      // For a real production app we'd use pagination or aggregation for a random feed.
      .limit(20);

    res.json({ success: true, data: { shorts } });
  } catch (error) { next(error); }
});

// POST /api/shorts/upload - Upload a short video
// Using authenticate for any logged in user (Farmer or Expert)
router.post('/upload', authenticate, uploadVideo.single('video'), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'Video file required' });
    
    const { title, description, category } = req.body;
    if (!title) return res.status(400).json({ success: false, message: 'Title is required' });

    // Upload to Cloudinary under 'agritech/shorts' folder using Video specific function
    const uploadResult = await uploadVideoToCloudinary(req.file.path, 'agritech/shorts');
    
    // Clean up temp file
    try { fs.unlinkSync(req.file.path); } catch(e) {}

    // 🧠 AI MODERATION LAYER 🧠
    const modResult = await checkAgriculturalContent(uploadResult.url, title, description);
    
    if (modResult && modResult.isAgriculture === false) {
      // It's not farming content -> Delete from Cloudinary to save space
      await deleteVideoFromCloudinary(uploadResult.public_id);
      return res.status(403).json({ 
        success: false, 
        message: `Blocked by AI: ${modResult.reason || 'This video does not appear to contain relevant agricultural content.'}` 
      });
    }

    const short = await Short.create({
      author: req.user._id,
      videoUrl: uploadResult.url,
      title,
      description,
      category
    });

    const populatedShort = await short.populate('author', 'name profilePhoto role');
    res.status(201).json({ success: true, message: 'Short uploaded successfully!', data: { short: populatedShort } });
  } catch (error) { 
    // Clean up temp file on error
    if (req.file) { try { fs.unlinkSync(req.file.path); } catch(e) {} }
    next(error); 
  }
});

// PUT /api/shorts/:id/like - Toggle Like
router.put('/:id/like', authenticate, async (req, res, next) => {
  try {
    const short = await Short.findById(req.params.id);
    if (!short) return res.status(404).json({ success: false, message: 'Short not found' });

    const index = short.likes.indexOf(req.user._id);
    if (index === -1) {
      short.likes.push(req.user._id);
    } else {
      short.likes.splice(index, 1);
    }
    
    await short.save();
    res.json({ success: true, data: { likes: short.likes } });
  } catch (error) { next(error); }
});

// POST /api/shorts/:id/comment - Add a comment
router.post('/:id/comment', authenticate, async (req, res, next) => {
  try {
    const { text } = req.body;
    if (!text) return res.status(400).json({ success: false, message: 'Comment text required' });

    const short = await Short.findById(req.params.id);
    if (!short) return res.status(404).json({ success: false, message: 'Short not found' });

    const comment = { user: req.user._id, text, createdAt: new Date() };
    short.comments.push(comment);
    await short.save();
    
    // Populate user info for the new comment before sending back
    await short.populate('comments.user', 'name profilePhoto role');
    const newComment = short.comments[short.comments.length - 1];

    res.status(201).json({ success: true, data: { comment: newComment } });
  } catch (error) { next(error); }
});

// GET /api/shorts/channel/:userId - Get specific creator's shorts
router.get('/channel/:userId', authenticate, async (req, res, next) => {
  try {
    const shorts = await Short.find({ author: req.params.userId })
      .populate('author', 'name profilePhoto role')
      .sort('-createdAt');
    res.json({ success: true, data: { shorts } });
  } catch (error) { next(error); }
});

// DELETE /api/shorts/:id - Creator deletes their own short
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const short = await Short.findById(req.params.id);
    if (!short) return res.status(404).json({ success: false, message: 'Short not found' });

    // Ensure it's the author
    if (short.author.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this short' });
    }

    // Delete from Cloudinary
    const { deleteVideoFromCloudinary } = require('../utils/cloudinary');
    const publicIdMatch = short.videoUrl.match(/\/v\d+\/agritech\/shorts\/(.+)\.\w+$/);
    if (publicIdMatch) {
       await deleteVideoFromCloudinary(`agritech/shorts/${publicIdMatch[1]}`);
    }

    await Short.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Short deleted successfully' });
  } catch (error) { next(error); }
});

module.exports = router;
