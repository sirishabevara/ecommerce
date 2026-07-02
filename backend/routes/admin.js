const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const User = require('../models/User');
const Vendor = require('../models/Vendor');
const Product = require('../models/Product');
const Order = require('../models/Order');
const Category = require('../models/Category');
const Coupon = require('../models/Coupon');
const Payout = require('../models/Payout');
const Notification = require('../models/Notification');

const adminOnly = [protect, authorize('admin')];

// ─── ANALYTICS ───────────────────────────────────────────────────────────────

router.get('/analytics/overview', ...adminOnly, async (req, res, next) => {
  try {
    const totalUsers = await User.countDocuments({ role: 'customer' });
    const totalVendors = await Vendor.countDocuments({ status: 'approved' });
    const totalProducts = await Product.countDocuments({ status: 'active' });
    const orders = await Order.find({});
    const totalOrders = orders.length;
    const gmv = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const aov = totalOrders > 0 ? gmv / totalOrders : 0;
    const pendingVendors = await Vendor.countDocuments({ status: 'pending' });

    // Last 7 days sales
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const recentOrders = await Order.find({ createdAt: { $gte: sevenDaysAgo } });
    const dailySales = {};
    recentOrders.forEach(o => {
      const day = o.createdAt.toISOString().split('T')[0];
      if (!dailySales[day]) dailySales[day] = { revenue: 0, orders: 0 };
      dailySales[day].revenue += o.totalAmount;
      dailySales[day].orders += 1;
    });

    res.json({ success: true, stats: { totalUsers, totalVendors, totalProducts, totalOrders, gmv, aov, pendingVendors }, dailySales });
  } catch (err) { next(err); }
});

router.get('/analytics/sales', ...adminOnly, async (req, res, next) => {
  try {
    const { period = '30d' } = req.query;
    const days = period === '7d' ? 7 : period === '90d' ? 90 : 30;
    const from = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const orders = await Order.find({ createdAt: { $gte: from } }).sort({ createdAt: 1 });
    const grouped = {};
    orders.forEach(o => {
      const day = o.createdAt.toISOString().split('T')[0];
      if (!grouped[day]) grouped[day] = { date: day, revenue: 0, orders: 0 };
      grouped[day].revenue += o.totalAmount;
      grouped[day].orders += 1;
    });
    res.json({ success: true, data: Object.values(grouped) });
  } catch (err) { next(err); }
});

router.get('/analytics/top-vendors', ...adminOnly, async (req, res, next) => {
  try {
    const vendors = await Vendor.find({ status: 'approved' }).sort({ totalRevenue: -1 }).limit(10)
      .populate('userId', 'name email');
    res.json({ success: true, vendors });
  } catch (err) { next(err); }
});

router.get('/analytics/top-products', ...adminOnly, async (req, res, next) => {
  try {
    const products = await Product.find({ status: 'active' }).sort({ totalSold: -1 }).limit(10)
      .populate('vendorId', 'storeName').populate('categoryId', 'name');
    res.json({ success: true, products });
  } catch (err) { next(err); }
});

// ─── VENDOR MANAGEMENT ───────────────────────────────────────────────────────

router.get('/vendors', ...adminOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const vendors = await Vendor.find(filter)
      .populate('userId', 'name email phone createdAt')
      .sort({ createdAt: -1 })
      .limit(limit * 1).skip((page - 1) * limit);
    const total = await Vendor.countDocuments(filter);
    res.json({ success: true, vendors, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

router.put('/vendors/:id/status', ...adminOnly, async (req, res, next) => {
  try {
    const { status, commissionRate, rejectionReason } = req.body;
    const vendor = await Vendor.findByIdAndUpdate(req.params.id, { status, ...(commissionRate && { commissionRate }), ...(rejectionReason && { rejectionReason }) }, { new: true }).populate('userId');
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    // Notify vendor
    const notifType = status === 'approved' ? 'vendor_approved' : 'vendor_rejected';
    const notifMsg = status === 'approved' ? 'Your vendor account has been approved! You can now start selling.' : `Your vendor application was rejected. Reason: ${rejectionReason || 'Not specified'}`;
    await Notification.create({ userId: vendor.userId._id, type: notifType, title: status === 'approved' ? 'Account Approved 🎉' : 'Application Rejected', message: notifMsg });
    res.json({ success: true, vendor });
  } catch (err) { next(err); }
});

// ─── CATEGORY MANAGEMENT ─────────────────────────────────────────────────────

router.get('/categories', ...adminOnly, async (req, res, next) => {
  try {
    const cats = await Category.find({}).sort({ sortOrder: 1 });
    res.json({ success: true, categories: cats });
  } catch (err) { next(err); }
});

router.post('/categories', ...adminOnly, async (req, res, next) => {
  try {
    const { name, description, imageUrl, parentCategoryId, sortOrder } = req.body;
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
    const cat = await Category.create({ name, slug, description, imageUrl, parentCategoryId: parentCategoryId || null, sortOrder });
    res.status(201).json({ success: true, category: cat });
  } catch (err) { next(err); }
});

router.put('/categories/:id', ...adminOnly, async (req, res, next) => {
  try {
    const cat = await Category.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, category: cat });
  } catch (err) { next(err); }
});

router.delete('/categories/:id', ...adminOnly, async (req, res, next) => {
  try {
    await Category.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { next(err); }
});

// ─── PRODUCT MODERATION ──────────────────────────────────────────────────────

router.get('/products', ...adminOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const products = await Product.find(filter)
      .populate('vendorId', 'storeName status').populate('categoryId', 'name')
      .sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit);
    const total = await Product.countDocuments(filter);
    res.json({ success: true, products, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

router.put('/products/:id/status', ...adminOnly, async (req, res, next) => {
  try {
    const product = await Product.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ success: true, product });
  } catch (err) { next(err); }
});

// ─── ORDER MANAGEMENT ────────────────────────────────────────────────────────

router.get('/orders', ...adminOnly, async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const orders = await Order.find(filter)
      .populate('userId', 'name email').sort({ createdAt: -1 })
      .limit(limit * 1).skip((page - 1) * limit);
    const total = await Order.countDocuments(filter);
    res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

router.put('/orders/:id/status', ...adminOnly, async (req, res, next) => {
  try {
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    res.json({ success: true, order });
  } catch (err) { next(err); }
});

// ─── PAYOUT MANAGEMENT ───────────────────────────────────────────────────────

router.get('/payouts', ...adminOnly, async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    if (status) filter.status = status;
    const payouts = await Payout.find(filter).populate('vendorId', 'storeName userId').sort({ createdAt: -1 });
    res.json({ success: true, payouts });
  } catch (err) { next(err); }
});

router.put('/payouts/:id', ...adminOnly, async (req, res, next) => {
  try {
    const { status, transactionId, adminNotes } = req.body;
    const payout = await Payout.findByIdAndUpdate(req.params.id,
      { status, transactionId, adminNotes, processedAt: new Date(), processedBy: req.user._id },
      { new: true }).populate('vendorId');
    if (status === 'paid') {
      await Vendor.findByIdAndUpdate(payout.vendorId._id, { $inc: { balance: -payout.amount } });
    }
    res.json({ success: true, payout });
  } catch (err) { next(err); }
});

// ─── USER MANAGEMENT ─────────────────────────────────────────────────────────

router.get('/users', ...adminOnly, async (req, res, next) => {
  try {
    const { role, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (role) filter.role = role;
    const users = await User.find(filter).sort({ createdAt: -1 }).limit(limit * 1).skip((page - 1) * limit);
    const total = await User.countDocuments(filter);
    res.json({ success: true, users, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

router.put('/users/:id/status', ...adminOnly, async (req, res, next) => {
  try {
    const user = await User.findByIdAndUpdate(req.params.id, { isActive: req.body.isActive }, { new: true });
    res.json({ success: true, user });
  } catch (err) { next(err); }
});

module.exports = router;
