const express = require('express');
const router = express.Router();
const ShopProduct = require('../models/ShopProduct');
const User = require('../models/User');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');
const cloudinary = require('cloudinary').v2;
const fs = require('fs');

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

const { validateProductImage, validateShopImage } = require('../utils/aiValidator');

const uploadToCloudinary = async (filePath) => {
  const result = await cloudinary.uploader.upload(filePath, { folder: 'agritech/shop-products' });
  fs.unlinkSync(filePath);
  return { public_id: result.public_id, url: result.secure_url };
};

// ─── SELLER PROTECTED ROUTES ─────────────────────────────────────────────────

// GET /api/seller/dashboard — Stats
router.get('/dashboard', authenticate, authorize('seller'), async (req, res, next) => {
  try {
    const sellerId = req.user._id;
    const [total, lowStock, products] = await Promise.all([
      ShopProduct.countDocuments({ seller: sellerId }),
      ShopProduct.countDocuments({ seller: sellerId, stock: { $gt: 0, $lte: 10 } }),
      ShopProduct.find({ seller: sellerId }).select('price stock')
    ]);
    const totalValue = products.reduce((sum, p) => sum + p.price * p.stock, 0);
    const outOfStock = products.filter(p => p.stock === 0).length;
    res.json({ success: true, data: { total, lowStock, outOfStock, totalValue } });
  } catch (error) { next(error); }
});

// GET /api/seller/products — All products of this seller
router.get('/products', authenticate, authorize('seller'), async (req, res, next) => {
  try {
    const { category, search, page = 1, limit = 20 } = req.query;
    const query = { seller: req.user._id };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    const products = await ShopProduct.find(query)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await ShopProduct.countDocuments(query);
    res.json({ success: true, data: { products, total } });
  } catch (error) { next(error); }
});

// POST /api/seller/products — Add product
router.post('/products', authenticate, authorize('seller'), upload.array('images', 5), async (req, res, next) => {
  try {
    const { name, category, price, stock, unit, unitValue, subUnit, description, brand, tags, discount } = req.body;
    if (!name || !category || !price || stock === undefined || !description) {
      return res.status(400).json({ success: false, message: 'name, category, price, stock, description are required' });
    }

    // AI IMAGE VALIDATION (OpenRouter)
    if (req.files && req.files.length > 0) {
      for (const file of req.files) {
        const aiResult = await validateProductImage(
          file.path, 
          category, 
          name, 
          brand, 
          { unit, unitValue, subUnit }, 
          description, 
          tags
        );
        if (!aiResult.isValid) {
          req.files.forEach(f => fs.existsSync(f.path) && fs.unlinkSync(f.path));
          return res.status(400).json({ 
            success: false, 
            message: `AI Validation Failed: ${aiResult.reason || 'Image content does not match the category.'}` 
          });
        }
      }
    }

    let images = [];
    if (req.files && req.files.length > 0) {
      images = await Promise.all(req.files.map(f => uploadToCloudinary(f.path)));
    }
    const product = await ShopProduct.create({
      seller: req.user._id, name, category, price: Number(price),
      stock: Number(stock), unit, unitValue, subUnit, description, brand, images,
      discount: Number(discount) || 0,
      tags: tags ? (Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim())) : []
    });
    res.status(201).json({ success: true, message: 'Product added successfully', data: { product } });
  } catch (error) { next(error); }
});

// PUT /api/seller/products/:id — Edit product
router.put('/products/:id', authenticate, authorize('seller'), upload.array('images', 5), async (req, res, next) => {
  try {
    const product = await ShopProduct.findOne({ _id: req.params.id, seller: req.user._id });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    const { name, category, price, stock, unit, unitValue, subUnit, description, brand, tags, discount } = req.body;

    // AI IMAGE VALIDATION for new uploads
    if (req.files && req.files.length > 0) {
      const targetCategory = category || product.category;
      const targetName = name || product.name;
      const targetBrand = brand || product.brand;
      const targetUnitInfo = { 
        unit: unit || product.unit, 
        unitValue: unitValue || product.unitValue, 
        subUnit: subUnit || product.subUnit 
      };
      const targetDesc = description || product.description;
      const targetTags = tags || product.tags;

      // Validate new uploads
      for (const file of req.files) {
        const aiResult = await validateProductImage(
          file.path, 
          targetCategory, 
          targetName, 
          targetBrand, 
          targetUnitInfo, 
          targetDesc, 
          targetTags
        );
        if (!aiResult.isValid) {
          req.files.forEach(f => fs.existsSync(f.path) && fs.unlinkSync(f.path));
          return res.status(400).json({ 
            success: false, 
            message: `AI Validation Failed: ${aiResult.reason}` 
          });
        }
      }
    } else {
      // Re-validate existing image if important fields changed
      const fieldsChanged = name || category || brand || unit || unitValue || subUnit || description || tags;
      if (fieldsChanged && product.images && product.images.length > 0) {
        const aiResult = await validateProductImage(
          product.images[0].url,
          category || product.category,
          name || product.name,
          brand || product.brand,
          { 
            unit: unit || product.unit, 
            unitValue: unitValue || product.unitValue, 
            subUnit: subUnit || product.subUnit 
          },
          description || product.description,
          tags || product.tags
        );
        if (!aiResult.isValid) {
          return res.status(400).json({ 
            success: false, 
            message: `AI Validation Failed (Existing Image): ${aiResult.reason}` 
          });
        }
      }
    }

    if (name) product.name = name;
    if (category) product.category = category;
    if (price !== undefined) product.price = Number(price);
    if (stock !== undefined) product.stock = Number(stock);
    if (unit) product.unit = unit;
    if (unitValue !== undefined) product.unitValue = Number(unitValue);
    if (subUnit) product.subUnit = subUnit;
    if (description) product.description = description;
    if (brand !== undefined) product.brand = brand;
    if (discount !== undefined) product.discount = Number(discount);
    if (tags) product.tags = Array.isArray(tags) ? tags : tags.split(',').map(t => t.trim());
    if (req.files && req.files.length > 0) {
      const newImages = await Promise.all(req.files.map(f => uploadToCloudinary(f.path)));
      product.images = [...product.images, ...newImages];
    }
    await product.save();
    res.json({ success: true, message: 'Product updated successfully', data: { product } });
  } catch (error) { next(error); }
});

// DELETE /api/seller/products/:id — Delete product
router.delete('/products/:id', authenticate, authorize('seller'), async (req, res, next) => {
  try {
    const product = await ShopProduct.findOneAndDelete({ _id: req.params.id, seller: req.user._id });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    // Delete images from cloudinary
    if (product.images && product.images.length > 0) {
      await Promise.allSettled(product.images.map(img => cloudinary.uploader.destroy(img.public_id)));
    }
    res.json({ success: true, message: 'Product deleted' });
  } catch (error) { next(error); }
});

// GET /api/seller/profile — Shop profile
router.get('/profile', authenticate, authorize('seller'), async (req, res) => {
  res.json({ success: true, data: { seller: req.user } });
});

// PUT /api/seller/profile — Update shop profile
router.put('/profile', authenticate, authorize('seller'), upload.fields([
  { name: 'shopBanner', maxCount: 1 }
]), async (req, res, next) => {
  try {
    const { shopName, shopAddress, shopContact, name } = req.body;
    const seller = req.user;

    // MANDATORY FIELD CHECK
    if (!shopName || !shopAddress || !shopContact || !name) {
      return res.status(400).json({ success: false, message: 'All shop details (Name, Address, Contact, Your Name) are mandatory.' });
    }

    // Ensure Banner and Logo also exist (either new or existing)
    if (!req.files?.shopBanner?.[0] && !seller.shopBanner) {
      return res.status(400).json({ success: false, message: 'Shop Banner is mandatory.' });
    }

    seller.shopName = shopName;
    seller.shopAddress = shopAddress;
    seller.shopContact = shopContact;
    seller.name = name;
    if (req.files?.shopBanner?.[0]) {
      const bannerFile = req.files.shopBanner[0];
      const aiResult = await validateShopImage(bannerFile.path, 'Banner', shopName || seller.shopName, shopAddress || seller.shopAddress, shopContact || seller.shopContact, name || seller.name);
      if (!aiResult.isValid) {
        fs.unlinkSync(bannerFile.path);
        return res.status(400).json({ success: false, message: `Banner AI Check Failed: ${aiResult.reason}` });
      }
      const img = await uploadToCloudinary(bannerFile.path);
      seller.shopBanner = img.url;
    }
    await seller.save();
    res.json({ success: true, message: 'Profile updated', data: { seller } });
  } catch (error) { next(error); }
});

// ─── PUBLIC ROUTES ────────────────────────────────────────────────────────────

// GET /api/seller/marketplace — All products from all sellers (public, filter/search)
router.get('/marketplace', authenticate, async (req, res, next) => {
  try {
    const { category, search, minPrice, maxPrice, page = 1, limit = 16 } = req.query;
    const query = { isAvailable: true, stock: { $gt: 0 } };
    if (category) query.category = category;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { brand: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    const products = await ShopProduct.find(query)
      .populate('seller', 'name shopName shopLogo shopAddress')
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(Number(limit));
    const total = await ShopProduct.countDocuments(query);
    res.json({ success: true, data: { products, total, page: Number(page), pages: Math.ceil(total / limit) } });
  } catch (error) { next(error); }
});

// GET /api/seller/marketplace/:id — Single product detail
router.get('/marketplace/:id', authenticate, async (req, res, next) => {
  try {
    const product = await ShopProduct.findById(req.params.id)
      .populate('seller', 'name shopName shopLogo shopAddress shopContact');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, data: { product } });
  } catch (error) { next(error); }
});

// GET /api/seller/shop/:sellerId — All products of a specific shop (public)
router.get('/shop/:sellerId', authenticate, async (req, res, next) => {
  try {
    const seller = await User.findById(req.params.sellerId).select('name shopName shopBanner shopLogo shopAddress shopContact');
    if (!seller) return res.status(404).json({ success: false, message: 'Shop not found' });
    const products = await ShopProduct.find({ seller: req.params.sellerId, isAvailable: true }).sort('-createdAt');
    res.json({ success: true, data: { seller, products } });
  } catch (error) { next(error); }
});

module.exports = router;
