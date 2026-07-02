const mongoose = require('mongoose');

const vendorSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
  storeName: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, default: '' },
  logoUrl: { type: String, default: '' },
  bannerUrl: { type: String, default: '' },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'suspended'], default: 'pending' },
  commissionRate: { type: Number, default: 10, min: 0, max: 100 },
  payoutDetails: {
    bankName: String,
    accountNumber: String,
    ifscCode: String,
    upiId: String,
  },
  businessDetails: {
    businessName: String,
    gstNumber: String,
    panNumber: String,
    address: String,
    documentUrl: String,
  },
  ratingAvg: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  totalSales: { type: Number, default: 0 },
  totalRevenue: { type: Number, default: 0 },
  balance: { type: Number, default: 0 },
  policies: {
    returnPolicy: { type: String, default: '7-day return policy' },
    shippingPolicy: { type: String, default: 'Ships within 2-3 business days' },
  },
  rejectionReason: { type: String, default: '' },
}, { timestamps: true });

module.exports = mongoose.model('Vendor', vendorSchema);
