require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const User = require('./models/User');
const Vendor = require('./models/Vendor');
const Category = require('./models/Category');
const Product = require('./models/Product');
const Coupon = require('./models/Coupon');
const Order = require('./models/Order');
const Notification = require('./models/Notification');

const PLACEHOLDER_IMAGES = {
  electronics: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=400&q=80',
  fashion: 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80',
  home: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&q=80',
  sports: 'https://images.unsplash.com/photo-1461896836934-ffe607ba8211?w=400&q=80',
  books: 'https://images.unsplash.com/photo-1524995997946-a1c2e315a42f?w=400&q=80',
  beauty: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&q=80',
  food: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?w=400&q=80',
  toys: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80',
};

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}), Vendor.deleteMany({}), Category.deleteMany({}),
      Product.deleteMany({}), Coupon.deleteMany({}), Order.deleteMany({}),
      Notification.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // ── USERS ──────────────────────────────────────────────────────────────
    // Note: plain password is passed - User model's pre('save') hook hashes it
    const plain = 'password123';

    const admin = await User.create({
      name: 'Admin User', email: 'admin@marketplace.com',
      passwordHash: plain, role: 'admin', isVerified: true,
    });

    const customer1 = await User.create({
      name: 'Priya Sharma', email: 'customer@test.com',
      passwordHash: plain, role: 'customer', isVerified: true,
      phone: '+91 9876543210',
      addresses: [{ label: 'Home', street: '12 MG Road', city: 'Bangalore', state: 'Karnataka', zip: '560001', isDefault: true }]
    });

    const customer2 = await User.create({
      name: 'Rahul Verma', email: 'rahul@test.com',
      passwordHash: plain, role: 'customer', isVerified: true,
      phone: '+91 9123456780',
    });

    const vendorUser1 = await User.create({
      name: 'TechZone Store', email: 'vendor1@test.com',
      passwordHash: plain, role: 'vendor', isVerified: true,
    });
    const vendorUser2 = await User.create({
      name: 'FashionHub', email: 'vendor2@test.com',
      passwordHash: plain, role: 'vendor', isVerified: true,
    });
    const vendorUser3 = await User.create({
      name: 'HomeDecor Plus', email: 'vendor3@test.com',
      passwordHash: plain, role: 'vendor', isVerified: true,
    });
    const pendingVendorUser = await User.create({
      name: 'Sports World', email: 'vendor4@test.com',
      passwordHash: plain, role: 'vendor', isVerified: true,
    });

    console.log('✅ Users created');

    // ── VENDORS ────────────────────────────────────────────────────────────
    const vendor1 = await Vendor.create({
      userId: vendorUser1._id, storeName: 'TechZone Store', slug: 'techzone-store',
      description: 'Your one-stop shop for premium electronics, gadgets, and tech accessories.',
      logoUrl: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=200&q=80',
      bannerUrl: PLACEHOLDER_IMAGES.electronics,
      status: 'approved', commissionRate: 8,
      ratingAvg: 4.5, totalReviews: 120, totalRevenue: 850000, balance: 42000,
      payoutDetails: { bankName: 'HDFC Bank', accountNumber: '1234567890', ifscCode: 'HDFC0001234' },
    });
    const vendor2 = await Vendor.create({
      userId: vendorUser2._id, storeName: 'FashionHub', slug: 'fashionhub',
      description: 'Trendy fashion for every occasion. Men, Women & Kids collections.',
      logoUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&q=80',
      bannerUrl: PLACEHOLDER_IMAGES.fashion,
      status: 'approved', commissionRate: 12,
      ratingAvg: 4.2, totalReviews: 87, totalRevenue: 620000, balance: 28000,
    });
    const vendor3 = await Vendor.create({
      userId: vendorUser3._id, storeName: 'HomeDecor Plus', slug: 'homedecor-plus',
      description: 'Transform your living space with our curated home decor collection.',
      logoUrl: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200&q=80',
      bannerUrl: PLACEHOLDER_IMAGES.home,
      status: 'approved', commissionRate: 10,
      ratingAvg: 4.7, totalReviews: 63, totalRevenue: 380000, balance: 19000,
    });
    await Vendor.create({
      userId: pendingVendorUser._id, storeName: 'Sports World', slug: 'sports-world',
      description: 'All your sporting needs at one place.',
      status: 'pending', commissionRate: 10,
      businessDetails: { businessName: 'Sports World Pvt Ltd', gstNumber: 'GST123456', panNumber: 'ABCDE1234F', address: 'Mumbai, Maharashtra' }
    });

    console.log('✅ Vendors created');

    // ── CATEGORIES ─────────────────────────────────────────────────────────
    const catElec = await Category.create({ name: 'Electronics', slug: 'electronics', description: 'Gadgets and tech products', imageUrl: PLACEHOLDER_IMAGES.electronics, sortOrder: 1 });
    const catFash = await Category.create({ name: 'Fashion', slug: 'fashion', description: 'Clothing and accessories', imageUrl: PLACEHOLDER_IMAGES.fashion, sortOrder: 2 });
    const catHome = await Category.create({ name: 'Home & Living', slug: 'home-living', description: 'Home decor and furniture', imageUrl: PLACEHOLDER_IMAGES.home, sortOrder: 3 });
    const catSports = await Category.create({ name: 'Sports & Fitness', slug: 'sports-fitness', description: 'Sports gear and equipment', imageUrl: PLACEHOLDER_IMAGES.sports, sortOrder: 4 });
    const catBooks = await Category.create({ name: 'Books', slug: 'books', description: 'Books and stationery', imageUrl: PLACEHOLDER_IMAGES.books, sortOrder: 5 });
    const catBeauty = await Category.create({ name: 'Beauty & Health', slug: 'beauty-health', description: 'Skincare, health & wellness', imageUrl: PLACEHOLDER_IMAGES.beauty, sortOrder: 6 });

    console.log('✅ Categories created');

    // ── PRODUCTS ───────────────────────────────────────────────────────────
    const products = await Product.create([
      // TechZone products
      { vendorId: vendor1._id, categoryId: catElec._id, name: 'Sony WH-1000XM5 Headphones', slug: 'sony-wh-1000xm5-headphones', description: 'Industry-leading noise canceling headphones with 30-hour battery life and crystal clear hands-free calling.', shortDescription: 'Premium noise-canceling wireless headphones', images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&q=80', 'https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&q=80'], price: 29999, discountPrice: 24999, stock: 45, status: 'active', isFeatured: true, ratingAvg: 4.8, reviewCount: 234, totalSold: 312, tags: ['headphones', 'sony', 'noise-canceling', 'wireless'], variants: [{ name: 'Color', options: ['Black', 'Silver', 'Midnight Blue'] }] },
      { vendorId: vendor1._id, categoryId: catElec._id, name: 'Apple MacBook Air M2', slug: 'apple-macbook-air-m2', description: 'The redesigned MacBook Air with the power of M2 chip. 13.6-inch Liquid Retina display, 18-hour battery.', shortDescription: 'Thin, light, with all-day battery life', images: ['https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600&q=80'], price: 114900, discountPrice: 109900, stock: 18, status: 'active', isFeatured: true, ratingAvg: 4.9, reviewCount: 156, totalSold: 89, tags: ['apple', 'macbook', 'laptop'], variants: [{ name: 'RAM', options: ['8GB', '16GB', '24GB'] }, { name: 'Storage', options: ['256GB', '512GB', '1TB'] }] },
      { vendorId: vendor1._id, categoryId: catElec._id, name: 'Samsung 4K Smart TV 55"', slug: 'samsung-4k-smart-tv-55', description: 'Crystal 4K UHD, Smart TV with Crystal Processor 4K, Multiple Voice Assistants, Gaming Mode.', images: ['https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=600&q=80'], price: 54999, discountPrice: 46999, stock: 22, status: 'active', ratingAvg: 4.5, reviewCount: 98, totalSold: 67, tags: ['samsung', 'tv', '4k', 'smart-tv'] },
      { vendorId: vendor1._id, categoryId: catElec._id, name: 'iPhone 15 Pro', slug: 'iphone-15-pro', description: 'Titanium design, A17 Pro chip, Pro camera system with 5x Telephoto camera.', images: ['https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?w=600&q=80'], price: 134900, discountPrice: 129900, stock: 30, status: 'active', isFeatured: true, ratingAvg: 4.9, reviewCount: 312, totalSold: 189, tags: ['apple', 'iphone', 'smartphone'], variants: [{ name: 'Storage', options: ['128GB', '256GB', '512GB', '1TB'] }, { name: 'Color', options: ['Black Titanium', 'White Titanium', 'Blue Titanium', 'Natural Titanium'] }] },
      { vendorId: vendor1._id, categoryId: catElec._id, name: 'Logitech MX Master 3S Mouse', slug: 'logitech-mx-master-3s', description: 'Advanced wireless mouse with ultra-fast scrolling, ergonomic design, 8000 DPI precision.', images: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=600&q=80'], price: 8999, discountPrice: 7499, stock: 80, status: 'active', ratingAvg: 4.7, reviewCount: 445, totalSold: 623, tags: ['logitech', 'mouse', 'wireless'] },

      // FashionHub products
      { vendorId: vendor2._id, categoryId: catFash._id, name: "Men's Slim Fit Suit", slug: 'mens-slim-fit-suit', description: 'Premium wool-blend slim fit suit. Perfect for formal occasions and business meetings.', images: ['https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600&q=80'], price: 12999, discountPrice: 9999, stock: 35, status: 'active', isFeatured: true, ratingAvg: 4.3, reviewCount: 67, totalSold: 89, tags: ['suit', 'formal', 'mens'], variants: [{ name: 'Size', options: ['36', '38', '40', '42', '44'] }, { name: 'Color', options: ['Navy Blue', 'Charcoal Grey', 'Black'] }] },
      { vendorId: vendor2._id, categoryId: catFash._id, name: "Women's Floral Maxi Dress", slug: 'womens-floral-maxi-dress', description: 'Beautiful floral print maxi dress, perfect for summer days. Light and breathable fabric.', images: ['https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=600&q=80'], price: 2499, discountPrice: 1799, stock: 60, status: 'active', ratingAvg: 4.5, reviewCount: 123, totalSold: 234, tags: ['dress', 'womens', 'summer', 'floral'], variants: [{ name: 'Size', options: ['XS', 'S', 'M', 'L', 'XL'] }, { name: 'Color', options: ['Blue Floral', 'Pink Floral', 'Yellow Floral'] }] },
      { vendorId: vendor2._id, categoryId: catFash._id, name: 'Nike Air Jordan 1 High', slug: 'nike-air-jordan-1-high', description: 'The iconic Air Jordan 1 High with premium leather upper and Air-Sole unit cushioning.', images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&q=80'], price: 14995, discountPrice: 12995, stock: 25, status: 'active', isFeatured: true, ratingAvg: 4.8, reviewCount: 567, totalSold: 445, tags: ['nike', 'shoes', 'jordan', 'sneakers'], variants: [{ name: 'Size (UK)', options: ['6', '7', '8', '9', '10', '11'] }] },
      { vendorId: vendor2._id, categoryId: catFash._id, name: 'Classic Leather Watch', slug: 'classic-leather-watch', description: 'Timeless elegance with a genuine leather strap and sapphire crystal glass.', images: ['https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=80'], price: 8999, discountPrice: 6999, stock: 40, status: 'active', ratingAvg: 4.4, reviewCount: 89, totalSold: 134, tags: ['watch', 'leather', 'classic'] },

      // HomeDecor products
      { vendorId: vendor3._id, categoryId: catHome._id, name: 'Boho Macrame Wall Hanging', slug: 'boho-macrame-wall-hanging', description: 'Handcrafted macrame wall hanging with natural cotton rope. Adds a bohemian touch to any room.', images: ['https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=600&q=80'], price: 1499, discountPrice: 1199, stock: 70, status: 'active', ratingAvg: 4.6, reviewCount: 45, totalSold: 89, tags: ['macrame', 'wall-decor', 'boho', 'handmade'] },
      { vendorId: vendor3._id, categoryId: catHome._id, name: 'Scented Soy Candle Set', slug: 'scented-soy-candle-set', description: 'Set of 3 handpoured soy wax candles in lavender, vanilla, and sandalwood fragrances.', images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&q=80'], price: 899, discountPrice: 699, stock: 120, status: 'active', isFeatured: true, ratingAvg: 4.9, reviewCount: 178, totalSold: 456, tags: ['candles', 'soy', 'scented', 'gift'] },
      { vendorId: vendor3._id, categoryId: catHome._id, name: 'Ergonomic Office Chair', slug: 'ergonomic-office-chair', description: 'Premium ergonomic chair with lumbar support, adjustable armrests, and breathable mesh back.', images: ['https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600&q=80'], price: 24999, discountPrice: 19999, stock: 15, status: 'active', ratingAvg: 4.5, reviewCount: 234, totalSold: 123, tags: ['chair', 'office', 'ergonomic', 'furniture'] },
      { vendorId: vendor3._id, categoryId: catHome._id, name: 'Ceramic Plant Pot Set', slug: 'ceramic-plant-pot-set', description: 'Set of 4 minimalist ceramic plant pots with drainage holes. Perfect for succulents and small plants.', images: ['https://images.unsplash.com/photo-1485955900006-10f4d324d411?w=600&q=80'], price: 1299, discountPrice: 999, stock: 90, status: 'active', ratingAvg: 4.7, reviewCount: 67, totalSold: 213, tags: ['plants', 'ceramic', 'pots', 'minimalist'] },
    ]);

    console.log(`✅ ${products.length} Products created`);

    // ── COUPONS ────────────────────────────────────────────────────────────
    await Coupon.create([
      { code: 'WELCOME10', description: '10% off for new customers', scope: 'platform', type: 'percentage', value: 10, minOrderValue: 500, expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), usageLimit: 1000, isActive: true },
      { code: 'FLAT500', description: '₹500 off on orders above ₹5000', scope: 'platform', type: 'fixed', value: 500, minOrderValue: 5000, expiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), usageLimit: 500, isActive: true },
      { code: 'TECH15', description: '15% off on electronics', scope: 'vendor', vendorId: vendor1._id, type: 'percentage', value: 15, minOrderValue: 2000, maxDiscount: 3000, expiryDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), usageLimit: 200, isActive: true },
    ]);

    console.log('✅ Coupons created');

    // ── SAMPLE ORDERS ──────────────────────────────────────────────────────
    const sampleOrder = await Order.create({
      userId: customer1._id,
      shippingAddress: { name: 'Priya Sharma', phone: '+91 9876543210', street: '12 MG Road', city: 'Bangalore', state: 'Karnataka', zip: '560001', country: 'India' },
      paymentInfo: { method: 'cod', status: 'paid', paidAt: new Date() },
      subOrders: [{
        vendorId: vendor1._id, vendorName: 'TechZone Store',
        items: [{ productId: products[0]._id, name: products[0].name, image: products[0].images[0], price: 24999, quantity: 1, variant: { Color: 'Black' } }],
        subtotal: 24999, commissionRate: 8, commissionAmount: 2000, vendorEarning: 22999, status: 'delivered',
        trackingInfo: { carrier: 'BlueDart', trackingNumber: 'BD123456789', estimatedDelivery: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000) }
      }],
      itemsTotal: 24999, discount: 0, totalAmount: 24999, status: 'delivered',
    });

    // ── NOTIFICATIONS ─────────────────────────────────────────────────────
    await Notification.create([
      { userId: customer1._id, type: 'order_delivered', title: 'Order Delivered!', message: `Your order #${sampleOrder.orderNumber} has been delivered.`, isRead: false },
      { userId: vendorUser1._id, type: 'general', title: 'New Order Received', message: 'You have a new order for Sony Headphones.', isRead: false },
      { userId: admin._id, type: 'vendor_approved', title: 'New Vendor Application', message: 'Sports World has applied to become a vendor.', isRead: false },
    ]);

    console.log('✅ Seed data created successfully!');
    console.log('\n📋 LOGIN CREDENTIALS:');
    console.log('  Admin   → admin@marketplace.com / password123');
    console.log('  Customer → customer@test.com / password123');
    console.log('  Vendor  → vendor1@test.com / password123 (TechZone Store - approved)');
    console.log('  Vendor  → vendor2@test.com / password123 (FashionHub - approved)');
    console.log('  Vendor  → vendor3@test.com / password123 (HomeDecor Plus - approved)');
    console.log('  Vendor  → vendor4@test.com / password123 (Sports World - pending)');

    mongoose.disconnect();
  } catch (err) {
    console.error('❌ Seed error:', err);
    mongoose.disconnect();
    process.exit(1);
  }
};

seed();
