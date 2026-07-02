const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Coupon = require('../models/Coupon');

// @route GET /api/coupons (admin + vendors)
router.get('/', protect, async (req, res, next) => {
  try {
    const filter = {};
    if (req.user.role === 'vendor') {
      const Vendor = require('../models/Vendor');
      const vendor = await Vendor.findOne({ userId: req.user._id });
      filter.$or = [{ scope: 'platform' }, { scope: 'vendor', vendorId: vendor._id }];
    }
    const coupons = await Coupon.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, coupons });
  } catch (err) { next(err); }
});

// @route POST /api/coupons (admin)
router.post('/', protect, authorize('admin', 'vendor'), async (req, res, next) => {
  try {
    const couponData = { ...req.body };
    if (req.user.role === 'vendor') {
      const Vendor = require('../models/Vendor');
      const vendor = await Vendor.findOne({ userId: req.user._id });
      couponData.scope = 'vendor';
      couponData.vendorId = vendor._id;
    }
    const coupon = await Coupon.create(couponData);
    res.status(201).json({ success: true, coupon });
  } catch (err) { next(err); }
});

// @route PUT /api/coupons/:id
router.put('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    const coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json({ success: true, coupon });
  } catch (err) { next(err); }
});

// @route DELETE /api/coupons/:id
router.delete('/:id', protect, authorize('admin'), async (req, res, next) => {
  try {
    await Coupon.findByIdAndDelete(req.params.id);
    res.json({ success: true, message: 'Coupon deleted' });
  } catch (err) { next(err); }
});

module.exports = router;
