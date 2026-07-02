import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiShoppingBag, FiArrowRight, FiPercent } from 'react-icons/fi';

function Home() {
  const [categories, setCategories] = useState([]);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [vendors, setVendors] = useState([]);
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [catRes, prodRes, vendRes, coupRes] = await Promise.all([
          api.get('/categories'),
          api.get('/products?limit=8'),
          api.get('/vendors'),
          api.get('/coupons')
        ]);
        setCategories(catRes.data.categories || []);
        setFeaturedProducts(prodRes.data.products || []);
        setVendors(vendRes.data.vendors || []);
        setCoupons(coupRes.data.coupons || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      {/* Hero Banner */}
      <div className="relative bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl overflow-hidden shadow-2xl p-8 sm:p-12 flex flex-col justify-center min-h-[350px]">
        <div className="absolute top-0 right-0 w-[40%] h-full bg-cover bg-center opacity-30 mix-blend-overlay" style={{ backgroundImage: `url('https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800&q=80')` }} />
        <div className="relative z-10 max-w-xl space-y-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-400/20 text-xs font-semibold text-indigo-300">
            <FiPercent /> Exclusive Launch Discount
          </span>
          <h1 className="text-4xl sm:text-5xl font-black text-white leading-tight">
            Discover Premium Stores in One Marketplace
          </h1>
          <p className="text-slate-300 text-sm sm:text-base">
            Shop directly from multiple independent sellers with unified shipping, dynamic order tracking, and custom promotions.
          </p>
          <div className="flex gap-4">
            <Link to="/products" className="btn-primary flex items-center gap-2">
              Browse Catalog <FiArrowRight />
            </Link>
            <Link to="/vendor/apply" className="btn-secondary bg-transparent border-slate-700 text-slate-200 hover:bg-slate-800 hover:text-white">
              Sell on ShopEasy
            </Link>
          </div>
        </div>
      </div>

      {/* Promos/Coupons Carousels */}
      {coupons.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">Active Deals & Vouchers</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {coupons.map(coupon => (
              <div key={coupon._id} className="bg-gradient-to-br from-indigo-650 to-indigo-800 bg-indigo-600 text-white rounded-2xl p-5 shadow-sm flex items-center justify-between border border-indigo-500 relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-white/5" />
                <div>
                  <span className="text-xs font-bold text-indigo-200 uppercase tracking-widest">{coupon.type === 'percentage' ? `${coupon.value}% Off` : `₹${coupon.value} Off`}</span>
                  <h3 className="text-lg font-bold mt-1">Code: <span className="font-mono bg-indigo-700/50 px-2 py-0.5 rounded text-white">{coupon.code}</span></h3>
                  <p className="text-xs text-indigo-100 mt-1">Min. order ₹{coupon.minOrderValue || 0}</p>
                </div>
                <div className="text-right">
                  <span className="bg-white text-indigo-700 text-xs font-black px-3 py-1.5 rounded-lg shadow-sm">CLAIM</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Categories */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Shop by Category</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-4">
          {categories.map(cat => (
            <Link key={cat._id} to={`/products?category=${cat._id}`} className="flex flex-col items-center p-4 bg-white rounded-2xl border border-slate-100 hover:shadow-md hover:-translate-y-0.5 transition-all text-center">
              <span className="text-xs font-semibold text-slate-700 capitalize mt-2">{cat.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Products */}
      <section className="space-y-4">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-bold text-slate-800">Featured Products</h2>
          <Link to="/products" className="text-primary-650 hover:underline text-sm font-semibold flex items-center gap-1">View All <FiArrowRight /></Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {featuredProducts.map(prod => (
            <Link key={prod._id} to={`/products/${prod.slug}`} className="card hover:shadow-lg transition-all group flex flex-col h-full bg-white border border-slate-100 rounded-2xl overflow-hidden">
              <div className="aspect-square bg-slate-50 relative overflow-hidden">
                <img src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80'} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                {prod.discountPrice && (
                  <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">SALE</span>
                )}
              </div>
              <div className="p-4 flex flex-col flex-1 justify-between space-y-2">
                <div>
                  <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{prod.vendorId?.storeName || 'Store'}</span>
                  <h3 className="font-semibold text-slate-800 text-sm group-hover:text-primary-600 transition-colors line-clamp-1">{prod.name}</h3>
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-base font-bold text-slate-900">₹{prod.discountPrice || prod.price}</span>
                  {prod.discountPrice && <span className="text-xs text-slate-405 line-through">₹{prod.price}</span>}
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Stores */}
      <section className="space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Meet Our Top Stores</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vendors.filter(v => v.status === 'approved').map(vend => (
            <Link key={vend._id} to={`/vendors/${vend.slug}`} className="card hover:shadow-lg transition-all bg-white border border-slate-100 p-6 flex items-center gap-4 rounded-2xl">
              <img src={vend.logoUrl || 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=100&q=80'} alt={vend.storeName} className="w-14 h-14 rounded-full object-cover border border-slate-100 bg-slate-50" />
              <div>
                <h3 className="font-bold text-slate-800 text-base">{vend.storeName}</h3>
                <p className="text-xs text-slate-500 line-clamp-1 mt-1">{vend.description}</p>
                <div className="flex items-center gap-2 mt-2">
                  <span className="text-xs font-bold text-yellow-600 bg-yellow-50 px-2 py-0.5 rounded">★ {vend.ratingAvg || '4.0'}</span>
                  <span className="text-xs text-slate-400">{vend.totalReviews || 0} reviews</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

export default Home;
