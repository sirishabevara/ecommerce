import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchCart, updateCartItem, removeCartItem, applyCoupon, removeCoupon } from '../../store/slices/cartSlice';
import { FiTrash2, FiTag, FiShoppingBag, FiArrowRight } from 'react-icons/fi';
import toast from 'react-hot-toast';

function CartPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const { items, couponApplied, discountAmount, loading } = useSelector(s => s.cart);
  const [couponCode, setCouponCode] = useState('');

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch, user]);

  const handleQuantityChange = (itemId, quantity) => {
    if (quantity < 1) return;
    dispatch(updateCartItem({ itemId, quantity }));
  };

  const handleRemove = (itemId) => {
    dispatch(removeCartItem(itemId));
  };

  const handleApplyCoupon = (e) => {
    e.preventDefault();
    if (!couponCode) return toast.error('Please enter a coupon code');
    dispatch(applyCoupon(couponCode.trim().toUpperCase()));
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    setCouponCode('');
  };

  // Calculations
  const subtotal = items.reduce((sum, item) => sum + (item.priceAtAdd || 0) * (item.quantity || 0), 0);
  const total = Math.max(0, subtotal - (discountAmount || 0));

  if (loading && items.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 max-w-xl mx-auto shadow-sm space-y-6 mt-12">
        <div className="w-16 h-16 bg-slate-50 text-slate-400 rounded-full flex items-center justify-center mx-auto border border-slate-100">
          <FiShoppingBag size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-800">Your Cart is Empty</h2>
          <p className="text-slate-500 text-sm">Looks like you haven't added anything to your cart yet.</p>
        </div>
        <Link to="/products" className="btn-primary inline-flex items-center gap-2">
          Start Shopping <FiArrowRight />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
      {/* Items List */}
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-2xl font-black text-slate-800">Shopping Cart</h1>
        <div className="space-y-4">
          {items.map(item => (
            <div key={item._id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row gap-6 items-center justify-between">
              {/* Product Info */}
              <div className="flex gap-4 items-center w-full sm:w-auto">
                <img
                  src={item.productId?.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=100&q=80'}
                  alt={item.productId?.name}
                  className="w-16 h-16 rounded-xl object-cover border border-slate-100 bg-slate-50"
                />
                <div>
                  <h3 className="font-bold text-slate-800 text-sm line-clamp-1">{item.productId?.name}</h3>
                  <span className="text-[10px] text-slate-405 font-bold uppercase tracking-wider">Store: {item.productId?.vendorId?.storeName || 'Store'}</span>
                  <div className="text-xs text-slate-500 font-semibold mt-1">₹{item.priceAtAdd} each</div>
                </div>
              </div>

              {/* Quantity Modifiers & Actions */}
              <div className="flex items-center gap-6 justify-between w-full sm:w-auto border-t sm:border-t-0 pt-4 sm:pt-0">
                <div className="flex items-center border border-slate-205 rounded-lg overflow-hidden">
                  <button onClick={() => handleQuantityChange(item._id, item.quantity - 1)} className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 font-bold text-xs">-</button>
                  <span className="px-3 py-1 text-xs font-semibold text-slate-800 w-8 text-center">{item.quantity}</span>
                  <button onClick={() => handleQuantityChange(item._id, item.quantity + 1)} className="px-2.5 py-1 bg-slate-50 hover:bg-slate-100 font-bold text-xs">+</button>
                </div>
                <div className="font-bold text-slate-900 text-sm w-20 text-right">
                  ₹{item.priceAtAdd * item.quantity}
                </div>
                <button onClick={() => handleRemove(item._id)} className="text-red-500 hover:text-red-650 p-2 rounded-lg hover:bg-red-50 transition-all">
                  <FiTrash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Section */}
      <aside className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit space-y-6">
        <h2 className="font-bold text-slate-800 text-lg border-b pb-4">Order Summary</h2>

        {/* Promo Code Input */}
        {user ? (
          <div className="space-y-2">
            <label className="label text-xs">Promo Code</label>
            {!couponApplied ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="COUPONCODE"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="input py-2 text-xs uppercase"
                />
                <button type="submit" className="btn-secondary py-2 text-xs font-bold shrink-0">Apply</button>
              </form>
            ) : (
              <div className="flex items-center justify-between bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-2 rounded-xl text-xs font-semibold">
                <span className="flex items-center gap-1.5"><FiTag /> Coupon "{couponApplied.code}" Applied</span>
                <button onClick={handleRemoveCoupon} className="text-emerald-700 hover:underline">Remove</button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center p-3 rounded-2xl bg-amber-50 text-amber-800 border border-amber-200 text-xs font-semibold">
            Login to apply discounts & checkout.
          </div>
        )}

        {/* Subtotal, discount, total */}
        <div className="space-y-3 pt-2 text-sm font-semibold text-slate-600 border-t">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span className="text-slate-900">₹{subtotal}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Discount</span>
              <span>- ₹{discountAmount}</span>
            </div>
          )}
          <div className="flex justify-between text-base font-black text-slate-900 border-t pt-3">
            <span>Total</span>
            <span>₹{total}</span>
          </div>
        </div>

        {/* Action Button */}
        {user ? (
          <Link to="/checkout" className="btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-xl shadow-lg shadow-primary-950/15">
            Proceed to Checkout <FiArrowRight />
          </Link>
        ) : (
          <Link to="/login" className="btn-primary w-full flex items-center justify-center gap-2 py-3 rounded-xl">
            Login to Checkout <FiArrowRight />
          </Link>
        )}
      </aside>
    </div>
  );
}

export default CartPage;
