import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema({
  product: { type: mongoose.Schema.Types.ObjectId, ref: 'Product', required: true },
  name: String,
  price: Number,
  image: String,
  qty: Number
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  items: [orderItemSchema],
  amount: Number,
  currency: { type: String, default: 'INR' },
  status: { type: String, enum: ['pending','paid','failed','cancelled'], default: 'pending' },
  paymentRef: { type: String, default: null }
}, { timestamps: true });

const Order = mongoose.model('Order', orderSchema);
export default Order;
