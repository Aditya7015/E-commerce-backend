import dotenv from 'dotenv';
import mongoose from 'mongoose';
import Product from '../src/models/Product.js';
import User from '../src/models/User.js';
import connectDB from '../src/config/db.js';
import products from './products.js';
import adminUser from './adminUser.js';

dotenv.config();

(async () => {
  try {
    await connectDB();
    await Product.deleteMany({});
    await Product.insertMany(products);
    await User.deleteMany({});
    await User.create(adminUser);
    console.log(`Seeded ${products.length} products and admin user: ${adminUser.email}`);
    process.exit(0);
  } catch (e) {
    console.error(e);
    process.exit(1);
  }
})();
