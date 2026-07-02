const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const Payout = require('../models/Payout');
const Vendor = require('../models/Vendor');
const Notification = require('../models/Notification');

// @route GET /api/payouts/me (vendor's own payouts)
router.get('/me', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    const payouts = await Payout.find({ vendorId: vendor._id }).sort({ createdAt: -1 });
    res.json({ success: true, payouts, balance: vendor.balance });
  } catch (err) { next(err); }
});

// @route POST /api/payouts (vendor requests payout)
router.post('/', protect, authorize('vendor'), async (req, res, next) => {
  try {
    const vendor = await Vendor.findOne({ userId: req.user._id });
    if (vendor.balance <= 0) return res.status(400).json({ success: false, message: 'No balance to withdraw' });
    const { amount, period } = req.body;
    if (amount > vendor.balance) return res.status(400).json({ success: false, message: 'Amount exceeds available balance' });
    const payout = await Payout.create({ vendorId: vendor._id, amount, period, status: 'requested' });
    res.status(201).json({ success: true, payout });
  } catch (err) { next(err); }
});

// Notification helper
const notify = async (userId, type, title, message) => {
  try { await Notification.create({ userId, type, title, message }); } catch (e) {}
};

module.exports = router;
