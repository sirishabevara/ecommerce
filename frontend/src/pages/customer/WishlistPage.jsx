import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FiHeart, FiTrash2, FiShoppingCart } from 'react-icons/fi';
import toast from 'react-hot-toast';

function WishlistPage() {
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('wishlist') || '[]');
    setWishlist(stored);
  }, []);

  const handleRemove = (id) => {
    const updated = wishlist.filter(item => item._id !== id);
    localStorage.setItem('wishlist', JSON.stringify(updated));
    setWishlist(updated);
    toast.success('Removed from wishlist');
  };

  if (wishlist.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 max-w-xl mx-auto shadow-sm space-y-6 mt-12">
        <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto border border-slate-100">
          <FiHeart size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-800">Your Wishlist is Empty</h2>
          <p className="text-slate-505 text-sm">Tap the heart icon on products to keep track of items you love.</p>
        </div>
        <Link to="/products" className="btn-primary inline-block">
          Explore Products
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <h1 className="text-2xl font-black text-slate-800">My Wishlist</h1>
      
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {wishlist.map(prod => (
          <div key={prod._id} className="card bg-white border border-slate-100 rounded-2xl overflow-hidden hover:shadow-lg transition-all group flex flex-col justify-between">
            <div className="aspect-square bg-slate-50 relative overflow-hidden">
              <img src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80'} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
            </div>
            <div className="p-4 space-y-3">
              <div>
                <h3 className="font-bold text-slate-800 text-sm line-clamp-1">{prod.name}</h3>
                <p className="text-xs text-slate-500 font-bold mt-1">₹{prod.discountPrice || prod.price}</p>
              </div>
              <div className="flex gap-2">
                <Link to={`/products/${prod.slug}`} className="btn-primary flex-1 py-1.5 text-xs text-center justify-center font-bold">
                  View Detail
                </Link>
                <button onClick={() => handleRemove(prod._id)} className="text-red-500 hover:text-red-650 p-2 rounded-lg bg-slate-50 hover:bg-red-50 transition-all">
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default WishlistPage;
