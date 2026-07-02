const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Review = require('../models/Review');
const Product = require('../models/Product');
const Order = require('../models/Order');

// @route GET /api/reviews/product/:productId
router.get('/product/:productId', async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const reviews = await Review.find({ productId: req.params.productId })
      .populate('userId', 'name avatar')
      .sort({ createdAt: -1 })
      .limit(limit * 1)
      .skip((page - 1) * limit);
    const total = await Review.countDocuments({ productId: req.params.productId });
    res.json({ success: true, reviews, total, pages: Math.ceil(total / limit) });
  } catch (err) { next(err); }
});

// @route POST /api/reviews/product/:productId
router.post('/product/:productId', protect, async (req, res, next) => {
  try {
    const { rating, comment, title, images, orderId } = req.body;
    // Verify purchase
    const order = await Order.findOne({ _id: orderId, userId: req.user._id });
    if (!order) return res.status(400).json({ success: false, message: 'You can only review purchased items' });

    const existing = await Review.findOne({ productId: req.params.productId, userId: req.user._id, orderId });
    if (existing) return res.status(400).json({ success: false, message: 'Review already submitted' });

    const product = await Product.findById(req.params.productId);
    const review = await Review.create({ productId: req.params.productId, vendorId: product.vendorId, userId: req.user._id, orderId, rating, comment, title, images: images || [] });

    // Update product rating
    const allReviews = await Review.find({ productId: req.params.productId });
    const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
    await Product.findByIdAndUpdate(req.params.productId, { ratingAvg: avg.toFixed(1), reviewCount: allReviews.length });

    res.status(201).json({ success: true, review });
  } catch (err) { next(err); }
});

module.exports = router;
