import express from 'express';
import { protect, admin } from '../middleware/auth.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';

const router = express.Router();

// create order from current cart
router.post('/', protect, async (req,res)=>{
  const cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) return res.status(400).json({ message: 'Cart is empty' });
  const amount = cart.items.reduce((s,i)=> s + i.price * i.qty, 0);
  const order = await Order.create({
    user: req.user._id,
    items: cart.items.map(i => ({ product: i.product, name: i.name, price: i.price, image: i.image, qty: i.qty })),
    amount,
    status: 'pending'
  });
  // clear cart
  cart.items = []; await cart.save();
  res.status(201).json(order);
});

// mark as paid (mock)
router.post('/:id/pay', protect, async (req,res)=>{
  const order = await Order.findOne({ _id: req.params.id, user: req.user._id });
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = 'paid';
  order.paymentRef = 'MOCK-' + Math.random().toString(36).slice(2,8).toUpperCase();
  await order.save();
  res.json(order);
});

// my orders
router.get('/mine', protect, async (req,res)=>{
  const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
  res.json(orders);
});

// admin: list all
router.get('/', protect, admin, async (req,res)=>{
  const orders = await Order.find({}).sort({ createdAt: -1 }).populate('user', 'name email');
  res.json(orders);
});

// admin: update status
router.put('/:id/status', protect, admin, async (req,res)=>{
  const { status } = req.body;
  const order = await Order.findById(req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found' });
  order.status = status || order.status;
  await order.save();
  res.json(order);
});

export default router;
