const mongoose = require('mongoose');

const variantSchema = new mongoose.Schema({
  name: String,
  options: [String],
});

const productSchema = new mongoose.Schema({
  vendorId: { type: mongoose.Schema.Types.ObjectId, ref: 'Vendor', required: true },
  categoryId: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
  name: { type: String, required: true, trim: true },
  slug: { type: String, required: true, unique: true, lowercase: true },
  description: { type: String, required: true },
  shortDescription: { type: String, default: '' },
  images: [{ type: String }],
  price: { type: Number, required: true, min: 0 },
  discountPrice: { type: Number, default: 0 },
  stock: { type: Number, required: true, min: 0, default: 0 },
  variants: [variantSchema],
  tags: [String],
  status: { type: String, enum: ['draft', 'active', 'unpublished'], default: 'draft' },
  ratingAvg: { type: Number, default: 0 },
  reviewCount: { type: Number, default: 0 },
  isFeatured: { type: Boolean, default: false },
  totalSold: { type: Number, default: 0 },
  weight: { type: Number, default: 0 },
  dimensions: {
    length: Number,
    width: Number,
    height: Number,
  },
}, { timestamps: true });

productSchema.index({ name: 'text', description: 'text', tags: 'text' });
productSchema.index({ slug: 1 });
productSchema.index({ categoryId: 1 });
productSchema.index({ vendorId: 1 });
productSchema.index({ status: 1 });
productSchema.index({ price: 1 });
productSchema.index({ ratingAvg: -1 });

module.exports = mongoose.model('Product', productSchema);
