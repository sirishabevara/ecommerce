const express = require('express');
const router = express.Router();
const Product = require('../models/Product');
const Vendor = require('../models/Vendor');

// @route GET /api/products
router.get('/', async (req, res, next) => {
  try {
    const { search, category, vendor, minPrice, maxPrice, rating, sort, status = 'active', page = 1, limit = 16, featured } = req.query;
    const filter = { status };
    if (search) filter.$text = { $search: search };
    if (category) filter.categoryId = category;
    if (vendor) filter.vendorId = vendor;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }
    if (rating) filter.ratingAvg = { $gte: Number(rating) };
    if (featured === 'true') filter.isFeatured = true;

    let sortObj = { createdAt: -1 };
    if (sort === 'price_asc') sortObj = { price: 1 };
    else if (sort === 'price_desc') sortObj = { price: -1 };
    else if (sort === 'rating') sortObj = { ratingAvg: -1 };
    else if (sort === 'popular') sortObj = { totalSold: -1 };

    const products = await Product.find(filter)
      .populate('vendorId', 'storeName slug status')
      .populate('categoryId', 'name slug')
      .sort(sortObj)
      .limit(limit * 1)
      .skip((page - 1) * limit)
      .lean();

    const total = await Product.countDocuments(filter);
    res.json({ success: true, products, total, pages: Math.ceil(total / limit), page: Number(page) });
  } catch (err) { next(err); }
});

// @route GET /api/products/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug })
      .populate('vendorId', 'storeName slug logoUrl bannerUrl ratingAvg totalReviews policies status')
      .populate('categoryId', 'name slug');
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

    // Related products
    const related = await Product.find({
      categoryId: product.categoryId,
      _id: { $ne: product._id },
      status: 'active'
    }).populate('vendorId', 'storeName slug').limit(8);

    res.json({ success: true, product, related });
  } catch (err) { next(err); }
});

module.exports = router;
