const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');
const Coupon = require('../models/Coupon');
const Notification = require('../models/Notification');

// @route POST /api/orders (checkout)
router.post('/', protect, async (req, res, next) => {
  try {
    const { shippingAddress, paymentMethod = 'cod' } = req.body;
    const cart = await Cart.findOne({ userId: req.user._id })
      .populate({ path: 'items.productId', populate: { path: 'vendorId' } });

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ success: false, message: 'Cart is empty' });
    }

    // Group items by vendor
    const vendorMap = {};
    for (const item of cart.items) {
      const product = item.productId;
      if (!product || product.status !== 'active') continue;
      if (product.stock < item.quantity) {
        return res.status(400).json({ success: false, message: `Insufficient stock for ${product.name}` });
      }
      const vid = product.vendorId._id.toString();
      if (!vendorMap[vid]) {
        vendorMap[vid] = { vendor: product.vendorId, items: [], subtotal: 0 };
      }
      const itemPrice = item.priceAtAdd * item.quantity;
      vendorMap[vid].items.push({ productId: product._id, name: product.name, image: product.images[0] || '', price: item.priceAtAdd, quantity: item.quantity, variant: item.variant });
      vendorMap[vid].subtotal += itemPrice;
    }

    const subOrders = [];
    let itemsTotal = 0;
    for (const [vid, data] of Object.entries(vendorMap)) {
      const vendor = await Vendor.findById(vid);
      const commissionRate = vendor.commissionRate || 10;
      const commissionAmount = (data.subtotal * commissionRate) / 100;
      const vendorEarning = data.subtotal - commissionAmount;
      subOrders.push({
        vendorId: vendor._id, vendorName: vendor.storeName,
        items: data.items, subtotal: data.subtotal,
        commissionRate, commissionAmount, vendorEarning,
        status: 'pending',
      });
      itemsTotal += data.subtotal;
    }

    let discount = 0;
    let couponData = null;
    if (cart.couponApplied) {
      discount = cart.couponApplied.discount || 0;
      couponData = cart.couponApplied;
      // Mark coupon used
      await Coupon.findOneAndUpdate({ code: cart.couponApplied.code }, { $inc: { usedCount: 1 }, $push: { usedBy: req.user._id } });
    }

    const totalAmount = Math.max(0, itemsTotal - discount);

    const order = await Order.create({
      userId: req.user._id,
      shippingAddress,
      paymentInfo: { method: paymentMethod, status: paymentMethod === 'cod' ? 'pending' : 'pending' },
      couponApplied: couponData,
      subOrders,
      itemsTotal,
      discount,
      totalAmount,
      status: 'confirmed',
    });

    // Update stock & vendor earnings
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.productId._id, { $inc: { stock: -item.quantity, totalSold: item.quantity } });
    }
    for (const sub of subOrders) {
      await Vendor.findByIdAndUpdate(sub.vendorId, { $inc: { balance: sub.vendorEarning, totalRevenue: sub.vendorEarning } });
    }

    // Clear cart
    await Cart.findOneAndDelete({ userId: req.user._id });

    // Notification
    await Notification.create({ userId: req.user._id, type: 'order_placed', title: 'Order Placed!', message: `Your order #${order.orderNumber} has been placed successfully.`, link: `/orders/${order._id}` });

    res.status(201).json({ success: true, order });
  } catch (err) { next(err); }
});

// @route GET /api/orders/my
router.get('/my', protect, async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 });
    res.json({ success: true, orders });
  } catch (err) { next(err); }
});

// @route GET /api/orders/:id
router.get('/:id', protect, async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id).populate('userId', 'name email');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.userId._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized' });
    }
    res.json({ success: true, order });
  } catch (err) { next(err); }
});

module.exports = router;
