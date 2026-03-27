
const mongoose = require('mongoose');
require('dotenv').config();
const ShopProduct = require('./models/ShopProduct');

const sellerId = '69c55345134b50a81007bbb3';

const sampleProducts = [
  {
    seller: sellerId,
    name: 'Premium Wheat Seeds',
    category: 'seed',
    price: 450,
    stock: 100,
    unit: 'kg',
    description: 'High-yield hybrid wheat seeds, ideal for Kharif season. High disease resistance and excellent germination rate.',
    brand: 'Krishi-Agro',
    isAvailable: true,
    tags: ['hybrid', 'wheat', 'high-yield']
  },
  {
    seller: sellerId,
    name: 'Organic Neem Pesticide',
    category: 'pesticide',
    price: 280,
    stock: 50,
    unit: 'litre',
    description: '100% natural and organic neem-based pesticide. Safe for all crops and effective against 200+ pest species.',
    brand: 'OrganicLife',
    isAvailable: true,
    tags: ['organic', 'pesticide', 'neem']
  },
  {
    seller: sellerId,
    name: 'NPK Fertilizer (19:19:19)',
    category: 'fertilizer',
    price: 1200,
    stock: 30,
    unit: 'bag',
    description: 'Water-soluble fertilizer containing Nitrogen, Phosphorus, and Potassium in equal proportions for balanced crop growth.',
    brand: 'IFFCO',
    isAvailable: true,
    tags: ['fertilizer', 'npk', 'growth']
  },
  {
    seller: sellerId,
    name: 'Hand-Held Seed Drill',
    category: 'equipment',
    price: 2500,
    stock: 10,
    unit: 'piece',
    description: 'Eco-friendly and easy-to-use manual seed drill for small farming plots. Reduces labor and ensures uniform sowing.',
    brand: 'AgriTools',
    isAvailable: true,
    tags: ['equipment', 'manual', 'sowing']
  }
];

async function seedProducts() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB...');
    
    // Optional: clear existing products for this seller if you want a clean start
    // await ShopProduct.deleteMany({ seller: sellerId });
    
    const count = await ShopProduct.insertMany(sampleProducts);
    console.log(`Successfully added ${count.length} sample products! ✅`);
    
    process.exit(0);
  } catch (err) {
    console.error('Error seeding products:', err);
    process.exit(1);
  }
}

seedProducts();
