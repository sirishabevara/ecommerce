const mongoose = require('mongoose');

const payoutSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  amount: { type: Number, required: true, min: 0 },
  period: {
    from: Date,
    to: Date,
  },
  status: { type: String, enum: ['requested', 'approved', 'paid', 'rejected'], default: 'requested' },
  paymentMethod: { type: String, default: 'bank_transfer' },
  transactionId: { type: String, default: '' },
  notes: { type: String, default: '' },
  adminNotes: { type: String, default: '' },
  processedAt: Date,
  processedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Payout', payoutSchema);
