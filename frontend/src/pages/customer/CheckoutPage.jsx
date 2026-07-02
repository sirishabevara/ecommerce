import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { fetchCart, clearCart } from '../../store/slices/cartSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { FiMapPin, FiCreditCard, FiCheckCircle, FiArrowRight } from 'react-icons/fi';

function CheckoutPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user } = useSelector(s => s.auth);
  const { items, couponApplied, discountAmount } = useSelector(s => s.cart);

  // Form States
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    dispatch(fetchCart());
    // Prefill if user has default addresses
    if (user?.addresses?.length > 0) {
      const addr = user.addresses.find(a => a.isDefault) || user.addresses[0];
      setStreet(addr.street || '');
      setCity(addr.city || '');
      setState(addr.state || '');
      setZip(addr.zip || '');
    }
  }, [dispatch, user]);

  const handleQuickAddress = () => {
    setStreet('12 MG Road');
    setCity('Bangalore');
    setState('Karnataka');
    setZip('560001');
  };

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (!street || !city || !state || !zip) {
      return toast.error('Please fill in all shipping fields');
    }

    setSubmitting(true);
    try {
      const { data } = await api.post('/orders', {
        shippingAddress: { street, city, state, zip },
        paymentMethod
      });

      if (data.success) {
        toast.success('Order placed successfully!');
        dispatch(clearCart());
        navigate(`/orders/${data.order._id}`);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Checkout failed');
    } finally {
      setSubmitting(false);
    }
  };

  const subtotal = items.reduce((sum, item) => sum + (item.priceAtAdd || 0) * (item.quantity || 0), 0);
  const total = Math.max(0, subtotal - (discountAmount || 0));

  if (items.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 font-bold">Your cart is empty.</p>
        <Link to="/products" className="btn-primary mt-4 inline-block">Browse Catalog</Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
      {/* Checkout Form */}
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-2xl font-black text-slate-800">Checkout</h1>

        <form onSubmit={handleCheckoutSubmit} className="space-y-6">
          {/* Shipping Address Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <div className="flex justify-between items-center">
              <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
                <FiMapPin /> Shipping Address
              </h2>
              <button
                type="button"
                onClick={handleQuickAddress}
                className="text-xs text-primary-600 font-semibold hover:underline"
              >
                Use Quick Fill Address
              </button>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="label text-xs">Street Address</label>
                <input
                  type="text"
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  className="input text-xs"
                  placeholder="123 Main St, Apartment 4B"
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="label text-xs">City</label>
                  <input
                    type="text"
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="input text-xs"
                    placeholder="Bangalore"
                  />
                </div>
                <div>
                  <label className="label text-xs">State</label>
                  <input
                    type="text"
                    value={state}
                    onChange={(e) => setState(e.target.value)}
                    className="input text-xs"
                    placeholder="Karnataka"
                  />
                </div>
                <div>
                  <label className="label text-xs">ZIP Code</label>
                  <input
                    type="text"
                    value={zip}
                    onChange={(e) => setZip(e.target.value)}
                    className="input text-xs"
                    placeholder="560001"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Payment Method Card */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 text-base flex items-center gap-2">
              <FiCreditCard /> Payment Method
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setPaymentMethod('cod')}
                className={`p-4 rounded-2xl border-2 flex items-center gap-3 text-left transition-all ${paymentMethod === 'cod' ? 'bg-primary-50 border-primary-500 text-primary-900' : 'bg-slate-50 border-slate-100 text-slate-650'}`}
              >
                <FiCheckCircle className={paymentMethod === 'cod' ? 'text-primary-650' : 'text-slate-300'} />
                <div>
                  <p className="font-bold text-sm">Cash on Delivery</p>
                  <p className="text-xs text-slate-400">Pay when order arrives</p>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMethod('card')}
                className={`p-4 rounded-2xl border-2 flex items-center gap-3 text-left transition-all ${paymentMethod === 'card' ? 'bg-primary-50 border-primary-500 text-primary-900' : 'bg-slate-50 border-slate-100 text-slate-650'}`}
              >
                <FiCheckCircle className={paymentMethod === 'card' ? 'text-primary-650' : 'text-slate-300'} />
                <div>
                  <p className="font-bold text-sm">Debit/Credit Card</p>
                  <p className="text-xs text-slate-400">Dummy payment transaction</p>
                </div>
              </button>
            </div>
          </div>

          {/* Place Order Button */}
          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-3.5 text-sm font-black rounded-xl shadow-lg shadow-primary-950/20"
          >
            {submitting ? 'Placing Order...' : `Place Order (₹${total})`}
          </button>
        </form>
      </div>

      {/* Cart Summary Panel */}
      <aside className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit space-y-6">
        <h2 className="font-bold text-slate-800 text-lg border-b pb-4">Order Items</h2>
        <div className="divide-y max-h-80 overflow-y-auto pr-2 scrollbar-hide">
          {items.map(item => (
            <div key={item._id} className="flex justify-between items-center py-3">
              <div className="flex gap-3 items-center">
                <img
                  src={item.productId?.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=60&q=80'}
                  alt={item.productId?.name}
                  className="w-10 h-10 rounded-lg object-cover bg-slate-50 border"
                />
                <div>
                  <p className="font-bold text-slate-800 text-xs line-clamp-1">{item.productId?.name}</p>
                  <p className="text-[10px] text-slate-400">Qty: {item.quantity} x ₹{item.priceAtAdd}</p>
                </div>
              </div>
              <span className="font-bold text-slate-900 text-xs">₹{item.priceAtAdd * item.quantity}</span>
            </div>
          ))}
        </div>

        {/* Calculations */}
        <div className="space-y-3 pt-4 border-t text-xs font-semibold text-slate-600">
          <div className="flex justify-between">
            <span>Items Subtotal</span>
            <span>₹{subtotal}</span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-emerald-600">
              <span>Promo Discount</span>
              <span>- ₹{discountAmount}</span>
            </div>
          )}
          <div className="flex justify-between text-sm font-black text-slate-900 border-t pt-3">
            <span>Total Payable</span>
            <span>₹{total}</span>
          </div>
        </div>
      </aside>
    </div>
  );
}

export default CheckoutPage;
