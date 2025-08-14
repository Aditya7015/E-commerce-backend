import express from 'express';
import Product from '../models/Product.js';
import { protect, admin } from '../middleware/auth.js';

const router = express.Router();

// GET all products
router.get('/', async (req,res) => {
  const products = await Product.find().sort({ createdAt: -1 });
  res.json(products);
});

// GET single product
router.get('/:id', async (req,res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  res.json(product);
});

// CREATE product (admin)
router.post('/', protect, admin, async (req,res) => {
  const p = await Product.create(req.body);
  res.status(201).json(p);
});

// UPDATE product (admin)
router.put('/:id', protect, admin, async (req,res) => {
  const p = await Product.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json(p);
});

// DELETE product (admin)
router.delete('/:id', protect, admin, async (req,res) => {
  await Product.findByIdAndDelete(req.params.id);
  res.json({ success: true });
});

export default router;
