const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

// @route GET /api/categories
router.get('/', async (req, res, next) => {
  try {
    const categories = await Category.find({ isActive: true }).sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, categories });
  } catch (err) { next(err); }
});

// @route GET /api/categories/:slug
router.get('/:slug', async (req, res, next) => {
  try {
    const category = await Category.findOne({ slug: req.params.slug, isActive: true });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    const subcategories = await Category.find({ parentCategoryId: category._id, isActive: true });
    res.json({ success: true, category, subcategories });
  } catch (err) { next(err); }
});

module.exports = router;
