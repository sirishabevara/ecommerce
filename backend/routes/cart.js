const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/auth');
const Cart = require('../models/Cart');
const Product = require('../models/Product');
const Coupon = require('../models/Coupon');

// @route GET /api/cart
router.get('/', protect, async (req, res, next) => {
  try {
    let cart = await Cart.findOne({ userId: req.user._id })
      .populate({ path: 'items.productId', populate: { path: 'vendorId', select: 'storeName slug status' } });
    if (!cart) cart = { items: [], couponApplied: null };
    res.json({ success: true, cart });
  } catch (err) { next(err); }
});

// @route POST /api/cart (add item)
router.post('/', protect, async (req, res, next) => {
  try {
    const { productId, quantity = 1, variant = {} } = req.body;
    const product = await Product.findById(productId).populate('vendorId');
    if (!product || product.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Product not available' });
    }
    if (product.stock < quantity) {
      return res.status(400).json({ success: false, message: 'Insufficient stock' });
    }
    let cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) cart = new Cart({ userId: req.user._id, items: [] });

    const existingIdx = cart.items.findIndex(i => i.productId.toString() === productId && JSON.stringify(i.variant) === JSON.stringify(variant));
    if (existingIdx > -1) {
      cart.items[existingIdx].quantity += quantity;
    } else {
      cart.items.push({ productId, vendorId: product.vendorId._id, variant, quantity, priceAtAdd: product.discountPrice || product.price });
    }
    await cart.save();
    cart = await Cart.findOne({ userId: req.user._id }).populate({ path: 'items.productId', populate: { path: 'vendorId', select: 'storeName slug' } });
    res.json({ success: true, cart });
  } catch (err) { next(err); }
});

// @route PUT /api/cart/:itemId
router.put('/:itemId', protect, async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    const item = cart.items.id(req.params.itemId);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    if (quantity <= 0) {
      cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    } else {
      item.quantity = quantity;
    }
    await cart.save();
    const updatedCart = await Cart.findOne({ userId: req.user._id }).populate({ path: 'items.productId', populate: { path: 'vendorId', select: 'storeName slug' } });
    res.json({ success: true, cart: updatedCart });
  } catch (err) { next(err); }
});

// @route DELETE /api/cart/:itemId
router.delete('/:itemId', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (!cart) return res.status(404).json({ success: false, message: 'Cart not found' });
    cart.items = cart.items.filter(i => i._id.toString() !== req.params.itemId);
    await cart.save();
    res.json({ success: true, message: 'Item removed' });
  } catch (err) { next(err); }
});

// @route DELETE /api/cart
router.delete('/', protect, async (req, res, next) => {
  try {
    await Cart.findOneAndDelete({ userId: req.user._id });
    res.json({ success: true, message: 'Cart cleared' });
  } catch (err) { next(err); }
});

// @route POST /api/cart/apply-coupon
router.post('/apply-coupon', protect, async (req, res, next) => {
  try {
    const { code } = req.body;
    const coupon = await Coupon.findOne({ code: code.toUpperCase(), isActive: true });
    if (!coupon) return res.status(404).json({ success: false, message: 'Invalid coupon code' });
    if (new Date() > coupon.expiryDate) return res.status(400).json({ success: false, message: 'Coupon expired' });
    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) return res.status(400).json({ success: false, message: 'Coupon usage limit reached' });
    if (coupon.usedBy.includes(req.user._id)) return res.status(400).json({ success: false, message: 'Coupon already used by you' });

    const cart = await Cart.findOne({ userId: req.user._id }).populate('items.productId');
    if (!cart) return res.status(404).json({ success: false, message: 'Cart is empty' });

    const subtotal = cart.items.reduce((sum, item) => sum + item.priceAtAdd * item.quantity, 0);
    if (coupon.minOrderValue && subtotal < coupon.minOrderValue) {
      return res.status(400).json({ success: false, message: `Minimum order value ₹${coupon.minOrderValue} required` });
    }
    let discount = coupon.type === 'percentage' ? (subtotal * coupon.value) / 100 : coupon.value;
    if (coupon.maxDiscount) discount = Math.min(discount, coupon.maxDiscount);

    cart.couponApplied = { code: coupon.code, discount, type: coupon.type };
    await cart.save();
    res.json({ success: true, discount, message: `Coupon applied! You save ₹${discount.toFixed(2)}` });
  } catch (err) { next(err); }
});

// @route DELETE /api/cart/coupon
router.delete('/coupon/remove', protect, async (req, res, next) => {
  try {
    const cart = await Cart.findOne({ userId: req.user._id });
    if (cart) { cart.couponApplied = null; await cart.save(); }
    res.json({ success: true, message: 'Coupon removed' });
  } catch (err) { next(err); }
});

module.exports = router;
