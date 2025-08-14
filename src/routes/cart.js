import express from 'express';
import { protect } from '../middleware/auth.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';

const router = express.Router();

// get or create cart
const getCart = async (userId) => {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = await Cart.create({ user: userId, items: [] });
  return cart;
};

router.get('/', protect, async (req,res)=>{
  const cart = await getCart(req.user._id);
  res.json(cart);
});

// add/update item
router.post('/add', protect, async (req,res)=>{
  const { productId, qty = 1 } = req.body;
  const product = await Product.findById(productId);
  if (!product) return res.status(404).json({ message: 'Product not found' });
  const cart = await getCart(req.user._id);
  const existing = cart.items.find(i => i.product.toString() === product._id.toString());
  if (existing) existing.qty += qty;
  else cart.items.push({ product: product._id, name: product.name, price: product.price, image: product.image, qty });
  cart.updatedAt = new Date();
  await cart.save();
  res.json(cart);
});

router.post('/set', protect, async (req,res)=>{
  // replace entire cart with items [{productId, qty}]
  const items = req.body.items || [];
  const cart = await getCart(req.user._id);
  cart.items = [];
  for (const it of items){
    const p = await Product.findById(it.productId);
    if (!p) continue;
    cart.items.push({ product: p._id, name: p.name, price: p.price, image: p.image, qty: Math.max(1, it.qty || 1) });
  }
  cart.updatedAt = new Date();
  await cart.save();
  res.json(cart);
});

router.post('/remove', protect, async (req,res)=>{
  const { productId } = req.body;
  const cart = await getCart(req.user._id);
  cart.items = cart.items.filter(i => i.product.toString() !== productId);
  cart.updatedAt = new Date();
  await cart.save();
  res.json(cart);
});

router.post('/clear', protect, async (req,res)=>{
  const cart = await getCart(req.user._id);
  cart.items = [];
  cart.updatedAt = new Date();
  await cart.save();
  res.json(cart);
});

export default router;
