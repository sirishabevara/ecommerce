const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Vendor = require('../models/Vendor');
const User = require('../models/User');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @route POST /api/vendors/register
router.post('/register', protect, async (req, res, next) => {
  try {
    const existing = await Vendor.findOne({ userId: req.user._id });
    if (existing) return res.status(400).json({ success: false, message: 'Vendor profile already exists' });

    const { storeName, description, businessDetails } = req.body;
    const slug = storeName.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
    const vendor = await Vendor.create({ userId: req.user._id, storeName, slug, description, businessDetails });
    await User.findByIdAndUpdate(req.user._id, { role: 'vendor' });
    res.status(201).json({ success: true, vendor });
  } catch (err) { next(err); }
});

// @route GET /api/vendors/me
router.get('/me', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id }).populate('userId', 'name email phone');
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor profile not found' });
    res.json({ success: true, vendor });
  } catch (err) { next(err); }
});

// @route PUT /api/vendors/me
router.put('/me', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOneAndUpdate({ userId: req.user._id }, req.body, { new: true, runValidators: true });
    res.json({ success: true, vendor });
  } catch (err) { next(err); }
});

// @route GET /api/vendors/me/stats
router.get('/me/stats', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const totalProducts = await Product.countDocuments({ vendorId: vendor._id, status: 'active' });
    const orders = await Order.find({ 'subOrders.vendorId': vendor._id });
    let totalRevenue = 0, totalOrders = 0;
    orders.forEach(order => {
      order.subOrders.forEach(sub => {
        if (sub.vendorId.toString() === vendor._id.toString()) {
          totalOrders++;
          totalRevenue += sub.vendorEarning || 0;
        }
      });
    });
    res.json({ success: true, stats: { totalProducts, totalOrders, totalRevenue, balance: vendor.balance } });
  } catch (err) { next(err); }
});

// @route GET /api/vendors/me/products
router.get('/me/products', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { vendorId: vendor._id };
    if (status) filter.status = status;
    const products = await Product.find(filter)
      .populate('categoryId', 'name')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Product.countDocuments(filter);
    res.json({ success: true, products, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// @route POST /api/vendors/me/products
router.post('/me/products', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (vendor.status !== 'approved') return res.status(403).json({ success: false, message: 'Vendor not approved' });
    const slug = req.body.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '') + '-' + Date.now();
    const product = await Product.create({ ...req.body, vendorId: vendor._id, slug });
    res.status(201).json({ success: true, product });
  } catch (err) { next(err); }
});

// @route PUT /api/vendors/me/products/:id
router.put('/me/products/:id', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const product = await Product.findOneAndUpdate({ _id: req.params.id, vendorId: vendor._id }, req.body, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });
    res.json({ success: true, product });
  } catch (err) { next(err); }
});

// @route DELETE /api/vendors/me/products/:id
router.delete('/me/products/:id', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    await Product.findOneAndDelete({ _id: req.params.id, vendorId: vendor._id });
    res.json({ success: true, message: 'Product deleted' });
  } catch (err) { next(err); }
});

// @route GET /api/vendors/me/orders
router.get('/me/orders', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const { status, page = 1, limit = 20 } = req.query;
    const filter = { 'subOrders.vendorId': vendor._id };
    if (status) filter['subOrders.status'] = status;
    const orders = await Order.find(filter)
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Order.countDocuments(filter);
    res.json({ success: true, orders, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// @route PUT /api/vendors/me/orders/:orderId/suborders/:subOrderId
router.put('/me/orders/:orderId/suborders/:subOrderId', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const order = await Order.findById(req.params.orderId);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    const sub = order.subOrders.id(req.params.subOrderId);
    if (!sub || sub.vendorId.toString() !== vendor._id.toString()) {
      return res.status(404).json({ success: false, message: 'Sub-order not found' });
    }
    const { status, trackingInfo } = req.body;
    if (status) sub.status = status;
    if (trackingInfo) sub.trackingInfo = trackingInfo;
    await order.save();
    res.json({ success: true, order });
  } catch (err) { next(err); }
});

// @route GET /api/vendors/:slug (public)
router.get('/:slug', async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ slug: req.params.slug, status: 'approved' });
    if (!vendor) return res.status(404).json({ success: false, message: 'Vendor not found' });
    const products = await Product.find({ vendorId: vendor._id, status: 'active' })
      .populate('categoryId', 'name slug').limit(20);
    res.json({ success: true, vendor, products });
  } catch (err) { next(err); }
});

// @route GET /api/vendors (public)
router.get('/', async (req, res, next) => {
  try {
    const vendors = await Vendor.find({ status: 'approved' }).sort({ ratingAvg: -1 }).limit(20);
    res.json({ success: true, vendors });
  } catch (err) { next(err); }
});

module.exports = router;
