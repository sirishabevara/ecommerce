import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiStar, FiInfo, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';

function VendorStorefront() {
  const { slug } = useParams();
  const [vendor, setVendor] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStorefront = async () => {
      setLoading(true);
      try {
        const { data } = await api.get(`/vendors/${slug}`);
        setVendor(data.vendor);
        setProducts(data.products || []);
      } catch (err) {
        console.error(err);
        toast.error('Store not found');
      } finally {
        setLoading(false);
      }
    };
    fetchStorefront();
  }, [slug]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!vendor) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 font-bold">Store not found.</p>
        <Link to="/" className="btn-primary mt-4 inline-block">Go Home</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12">
      {/* Store Banner */}
      <div className="relative bg-slate-900 rounded-3xl overflow-hidden shadow-xl min-h-[220px] flex items-end p-8">
        <div className="absolute top-0 left-0 w-full h-full bg-cover bg-center opacity-40" style={{ backgroundImage: `url(${vendor.bannerUrl || 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800&q=80'})` }} />
        <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-t from-slate-950 via-slate-950/40 to-transparent" />
        
        <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 w-full">
          <img
            src={vendor.logoUrl || 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&q=80'}
            alt={vendor.storeName}
            className="w-20 h-20 rounded-full object-cover border-4 border-slate-800 bg-white"
          />
          <div className="text-center sm:text-left space-y-2">
            <h1 className="text-2xl sm:text-3xl font-black text-white">{vendor.storeName}</h1>
            <p className="text-slate-350 text-xs sm:text-sm max-w-xl">{vendor.description}</p>
            
            <div className="flex items-center justify-center sm:justify-start gap-4 text-xs font-semibold text-white/80">
              <span className="flex items-center gap-1 text-yellow-405"><FiStar size={14} className="fill-current" /> {vendor.ratingAvg || '4.0'}</span>
              <span>•</span>
              <span>{vendor.totalReviews || 0} reviews</span>
            </div>
          </div>
        </div>
      </div>

      {/* Store Products */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Info panel */}
        <aside className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit space-y-4 text-xs text-slate-600">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b pb-3"><FiInfo /> Store Policies</h3>
          <div>
            <p className="font-semibold text-slate-800">Shipping Policy:</p>
            <p className="text-slate-500 mt-0.5">{vendor.policies?.shipping || 'Standard delivery in 3-5 business days.'}</p>
          </div>
          <div>
            <p className="font-semibold text-slate-800">Return Policy:</p>
            <p className="text-slate-505 mt-0.5">{vendor.policies?.refund || 'Easy returns within 7 days of delivery.'}</p>
          </div>
        </aside>

        {/* Store Catalog */}
        <main className="lg:col-span-3 space-y-6">
          <h2 className="font-black text-slate-800 text-lg flex items-center gap-1.5"><FiShoppingBag /> Store Products ({products.length})</h2>
          
          {products.length === 0 ? (
            <div className="bg-white p-12 rounded-3xl border border-slate-100 text-center text-slate-500 font-semibold">
              This store has no active products listed.
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
              {products.map(prod => (
                <Link key={prod._id} to={`/products/${prod.slug}`} className="card hover:shadow-lg transition-all group flex flex-col h-full bg-white border border-slate-100 rounded-2xl overflow-hidden">
                  <div className="aspect-square bg-slate-50 relative overflow-hidden">
                    <img src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80'} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                  </div>
                  <div className="p-4 space-y-2 flex flex-col flex-1 justify-between">
                    <h3 className="font-semibold text-slate-850 text-sm group-hover:text-primary-600 transition-colors line-clamp-1">{prod.name}</h3>
                    <span className="text-base font-bold text-slate-900">₹{prod.discountPrice || prod.price}</span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default VendorStorefront;
