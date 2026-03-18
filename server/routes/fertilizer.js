const express = require('express');
const router = express.Router();
const Fertilizer = require('../models/Fertilizer');
const { authenticate, authorize } = require('../middleware/auth');

// GET /api/fertilizers
router.get('/', authenticate, async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, page = 1, limit = 12 } = req.query;
    const query = { isAvailable: true };
    if (category) query.category = category;
    if (minPrice || maxPrice) { query.marketPrice = {}; if (minPrice) query.marketPrice.$gte = Number(minPrice); if (maxPrice) query.marketPrice.$lte = Number(maxPrice); }
    if (search) query.$text = { $search: search };
    const fertilizers = await Fertilizer.find(query).sort('-createdAt').skip((page - 1) * limit).limit(Number(limit));
    const total = await Fertilizer.countDocuments(query);
    res.json({ success: true, data: { fertilizers, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

// GET /api/fertilizers/:id
router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const fertilizer = await Fertilizer.findById(req.params.id);
    if (!fertilizer) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: { fertilizer } });
  } catch (error) { next(error); }
});

// In-memory cart (use Redis/DB in production)
const carts = new Map();

// POST /api/fertilizers/cart
router.post('/cart', authenticate, (req, res) => {
  const userId = req.user._id.toString();
  const { fertilizerId, quantity = 1 } = req.body;
  const cart = carts.get(userId) || [];
  const existing = cart.find(item => item.fertilizerId === fertilizerId);
  if (existing) existing.quantity += quantity;
  else cart.push({ fertilizerId, quantity });
  carts.set(userId, cart);
  res.json({ success: true, message: 'Added to cart', data: { cart } });
});

// GET /api/fertilizers/cart
router.get('/cart/items', authenticate, async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    const cart = carts.get(userId) || [];
    const populated = await Promise.all(
      cart.map(async item => {
        const product = await Fertilizer.findById(item.fertilizerId).select('name marketPrice govtPrice images unit');
        return { ...item, product };
      })
    );
    const total = populated.reduce((sum, item) => sum + (item.product?.marketPrice || 0) * item.quantity, 0);
    res.json({ success: true, data: { cart: populated, total } });
  } catch (error) { next(error); }
});

// POST /api/fertilizers/checkout
router.post('/checkout', authenticate, async (req, res, next) => {
  try {
    const userId = req.user._id.toString();
    const cart = carts.get(userId) || [];
    if (!cart.length) return res.status(400).json({ success: false, message: 'Cart is empty' });
    const { deliveryAddress, paymentMethod } = req.body;
    // In production, integrate payment gateway here
    const orderNum = `FERT-${Date.now()}`;
    carts.delete(userId); // clear cart after checkout
    res.json({ success: true, message: 'Order placed successfully', data: { orderNumber: orderNum, deliveryAddress, paymentMethod } });
  } catch (error) { next(error); }
});

module.exports = router;
