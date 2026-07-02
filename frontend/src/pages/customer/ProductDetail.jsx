import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { addToCart } from '../../store/slices/cartSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { FiShoppingCart, FiStar, FiHeart } from 'react-icons/fi';

function ProductDetail() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);

  const [product, setProduct] = useState(null);
  const [related, setRelated] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [qty, setQty] = useState(1);

  // Review Form States
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchProductDetail = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/products/${slug}`);
      setProduct(data.product);
      setRelated(data.related || []);
      
      // Fetch reviews
      const reviewRes = await api.get(`/reviews/product/${data.product._id}`);
      setReviews(reviewRes.data.reviews || []);
    } catch (err) {
      console.error(err);
      toast.error('Product not found');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductDetail();
    setQty(1);
  }, [slug]);

  const handleAddToCart = () => {
    if (!product) return;
    dispatch(addToCart({ productId: product._id, quantity: qty }));
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!comment) return toast.error('Please write a comment');
    if (!user) return toast.error('Please login to leave a review');

    setSubmittingReview(true);
    try {
      await api.post('/reviews', {
        productId: product._id,
        rating,
        comment
      });
      toast.success('Review submitted successfully!');
      setComment('');
      // Refresh details
      fetchProductDetail();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 font-bold">Product not found.</p>
        <Link to="/products" className="btn-primary mt-4 inline-block">Back to Products</Link>
      </div>
    );
  }

  return (
    <div className="space-y-12 pb-12">
      {/* Product Details Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
        {/* Images */}
        <div className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-100">
          <img
            src={product.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=600&q=80'}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Info */}
        <div className="space-y-6 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-primary-650 bg-primary-50 px-3 py-1 rounded-full uppercase tracking-wider">
                {product.categoryId?.name || 'Category'}
              </span>
              <span className={`text-xs font-bold px-3 py-1 rounded-full ${product.stock > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                {product.stock > 0 ? `In Stock (${product.stock})` : 'Out of Stock'}
              </span>
            </div>

            <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-tight">{product.name}</h1>
            
            {/* Vendor Shop link */}
            <div className="flex items-center gap-2 text-sm text-slate-500">
              <span>Sold by:</span>
              <Link to={`/vendors/${product.vendorId?.slug}`} className="font-semibold text-primary-600 hover:underline">
                {product.vendorId?.storeName}
              </Link>
            </div>

            {/* Ratings Summary */}
            <div className="flex items-center gap-2">
              <div className="flex text-yellow-500">
                <FiStar className="fill-current" />
              </div>
              <span className="text-sm font-bold text-slate-700">{product.ratingAvg || 'No reviews'}</span>
              <span className="text-xs text-slate-400">({product.totalReviews || 0} customer reviews)</span>
            </div>

            {/* Pricing */}
            <div className="flex items-baseline gap-3 pt-2">
              <span className="text-3xl font-black text-slate-900">₹{product.discountPrice || product.price}</span>
              {product.discountPrice && (
                <>
                  <span className="text-base text-slate-400 line-through">₹{product.price}</span>
                  <span className="text-xs font-black text-red-500 bg-red-50 px-2 py-0.5 rounded-full">
                    {Math.round(((product.price - product.discountPrice) / product.price) * 100)}% OFF
                  </span>
                </>
              )}
            </div>

            <p className="text-slate-500 text-sm leading-relaxed pt-2">{product.description}</p>
          </div>

          {/* Add to Cart Actions */}
          <div className="border-t pt-6 space-y-4">
            {product.stock > 0 ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                  <button onClick={() => setQty(Math.max(1, qty - 1))} className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-650 font-bold transition-all">-</button>
                  <span className="px-4 py-2 font-semibold text-slate-800 w-12 text-center">{qty}</span>
                  <button onClick={() => setQty(Math.min(product.stock, qty + 1))} className="px-3 py-2 bg-slate-50 hover:bg-slate-100 text-slate-650 font-bold transition-all">+</button>
                </div>
                
                <button onClick={handleAddToCart} className="btn-primary flex-1 flex items-center justify-center gap-2 py-3 rounded-xl shadow-lg shadow-primary-950/15">
                  <FiShoppingCart size={18} /> Add to Cart
                </button>
              </div>
            ) : (
              <button disabled className="btn-primary w-full bg-slate-200 text-slate-450 cursor-not-allowed">
                Out of Stock
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Reviews Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-6">
          <h2 className="text-xl font-bold text-slate-800">Customer Reviews ({reviews.length})</h2>
          
          {reviews.length === 0 ? (
            <p className="text-slate-500 text-sm bg-white p-6 rounded-2xl border border-slate-100">No reviews yet. Be the first to review this product!</p>
          ) : (
            <div className="space-y-4">
              {reviews.map(rev => (
                <div key={rev._id} className="bg-white p-6 rounded-2xl border border-slate-100 space-y-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className="font-bold text-slate-800 text-sm">{rev.userId?.name || 'Anonymous'}</h4>
                      <span className="text-[10px] text-slate-400">{new Date(rev.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-1 text-yellow-500">
                      <FiStar className="fill-current" size={14} />
                      <span className="text-xs font-bold">{rev.rating}</span>
                    </div>
                  </div>
                  <p className="text-slate-600 text-sm">{rev.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Review Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit space-y-4">
          <h3 className="font-bold text-slate-800 text-base">Write a Review</h3>
          {user ? (
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="label">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(val => (
                    <button
                      key={val}
                      type="button"
                      onClick={() => setRating(val)}
                      className={`p-1.5 rounded-lg border transition-all ${rating >= val ? 'bg-yellow-50 border-yellow-300 text-yellow-500' : 'bg-slate-50 border-slate-200 text-slate-300'}`}
                    >
                      <FiStar className={rating >= val ? 'fill-current' : ''} size={18} />
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label className="label">Your Comments</label>
                <textarea
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  rows={4}
                  className="input text-xs resize-none"
                  placeholder="Share your thoughts about this product..."
                />
              </div>
              <button type="submit" disabled={submittingReview} className="btn-primary w-full py-2 text-xs">
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </form>
          ) : (
            <div className="text-center py-4 space-y-3">
              <p className="text-slate-500 text-xs">You must be logged in to review products.</p>
              <Link to="/login" className="btn-secondary w-full py-2 text-xs font-bold inline-block">Login Now</Link>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      {related.length > 0 && (
        <section className="space-y-4">
          <h2 className="text-xl font-bold text-slate-800">You May Also Like</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {related.map(prod => (
              <Link key={prod._id} to={`/products/${prod.slug}`} className="card hover:shadow-lg transition-all group flex flex-col h-full bg-white border border-slate-100 rounded-2xl overflow-hidden">
                <div className="aspect-square bg-slate-50 relative overflow-hidden">
                  <img src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80'} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{prod.vendorId?.storeName}</span>
                    <h3 className="font-semibold text-slate-800 text-sm group-hover:text-primary-600 transition-colors line-clamp-1">{prod.name}</h3>
                  </div>
                  <span className="text-base font-bold text-slate-900">₹{prod.discountPrice || prod.price}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ProductDetail;
