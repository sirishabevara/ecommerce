import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiShoppingBag, FiArrowRight } from 'react-icons/fi';

function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const { data } = await api.get('/orders/my');
        setOrders(data.orders || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-100 max-w-xl mx-auto shadow-sm space-y-6 mt-12">
        <div className="w-16 h-16 bg-slate-50 text-slate-450 rounded-full flex items-center justify-center mx-auto border border-slate-100">
          <FiShoppingBag size={28} />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-slate-800">No Orders Placed Yet</h2>
          <p className="text-slate-505 text-sm">Browse our wide catalog and order items from multiple vendors.</p>
        </div>
        <Link to="/products" className="btn-primary inline-flex items-center gap-2">
          Start Shopping <FiArrowRight />
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-12 max-w-4xl mx-auto">
      <h1 className="text-2xl font-black text-slate-800">My Orders</h1>
      
      <div className="space-y-4">
        {orders.map(order => (
          <div key={order._id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-3">
                <span className="text-sm font-bold text-slate-800">Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}</span>
                <span className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleDateString()}</span>
              </div>
              <p className="text-xs text-slate-500 font-semibold">
                Items: {order.subOrders.reduce((sum, sub) => sum + sub.items.length, 0)} • Total: ₹{order.totalAmount}
              </p>
              <div className="flex gap-2">
                <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full ${order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                  {order.status}
                </span>
                <span className={`text-[10px] uppercase font-black px-2 py-0.5 rounded-full ${order.paymentInfo?.status === 'paid' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                  Payment: {order.paymentInfo?.status}
                </span>
              </div>
            </div>

            <Link to={`/orders/${order._id}`} className="btn-secondary py-2 px-4 text-xs font-bold inline-flex items-center gap-1.5 self-stretch sm:self-auto text-center justify-center">
              View Order Details <FiArrowRight />
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}

export default OrdersPage;
