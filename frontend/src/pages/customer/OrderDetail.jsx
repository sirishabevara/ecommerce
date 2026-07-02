import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiPackage, FiMapPin, FiCreditCard, FiArrowLeft } from 'react-icons/fi';
import toast from 'react-hot-toast';

function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrderDetail = async () => {
      try {
        const { data } = await api.get(`/orders/${id}`);
        setOrder(data.order);
      } catch (err) {
        console.error(err);
        toast.error('Failed to load order details');
      } finally {
        setLoading(false);
      }
    };
    fetchOrderDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-12">
        <p className="text-slate-500 font-bold">Order not found.</p>
        <Link to="/orders" className="btn-primary mt-4 inline-block">Back to Orders</Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 max-w-4xl mx-auto animate-fade-in">
      <div className="flex justify-between items-center">
        <Link to="/orders" className="text-slate-500 hover:text-slate-800 text-sm font-semibold flex items-center gap-1.5">
          <FiArrowLeft /> Back to Orders
        </Link>
        <span className="text-xs text-slate-400 font-medium">Placed on: {new Date(order.createdAt).toLocaleString()}</span>
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-3xl border border-slate-105 shadow-sm gap-4">
        <div>
          <h1 className="text-xl font-black text-slate-800">Order #{order.orderNumber || order._id.slice(-6).toUpperCase()}</h1>
          <p className="text-xs text-slate-500 font-semibold mt-1">Status: <span className="uppercase text-primary-650">{order.status}</span></p>
        </div>
        <div className="flex gap-2">
          <span className={`text-xs font-bold px-3 py-1 rounded-full ${order.paymentInfo?.status === 'paid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-705 border border-red-200'}`}>
            Payment: {order.paymentInfo?.status.toUpperCase()}
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Shipping details */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-3">
            <FiMapPin /> Shipping Information
          </h2>
          {order.shippingAddress ? (
            <div className="text-xs text-slate-600 space-y-1">
              <p className="font-semibold text-slate-800">{order.userId?.name}</p>
              <p>{order.shippingAddress.street}</p>
              <p>{order.shippingAddress.city}, {order.shippingAddress.state} - {order.shippingAddress.zip}</p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">No address details available.</p>
          )}
        </div>

        {/* Payment details */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2 border-b pb-3">
            <FiCreditCard /> Payment Information
          </h2>
          <div className="text-xs text-slate-600 space-y-1">
            <p><span className="font-semibold text-slate-800">Method:</span> <span className="uppercase">{order.paymentInfo?.method}</span></p>
            <p><span className="font-semibold text-slate-800">Status:</span> <span className="uppercase">{order.paymentInfo?.status}</span></p>
          </div>
        </div>
      </div>

      {/* Sub Orders split */}
      <div className="space-y-6">
        <h2 className="font-bold text-slate-800 text-base flex items-center gap-2"><FiPackage /> Items Split by Vendor</h2>
        
        {order.subOrders?.map((sub, idx) => (
          <div key={idx} className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            {/* Sub Order header */}
            <div className="bg-slate-50 px-6 py-4 flex justify-between items-center border-b">
              <div>
                <p className="font-bold text-xs text-slate-500 uppercase tracking-wider">Store</p>
                <h4 className="font-bold text-slate-800 text-sm">{sub.vendorName}</h4>
              </div>
              <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full ${sub.status === 'delivered' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                {sub.status.toUpperCase()}
              </span>
            </div>

            {/* Sub Order Items list */}
            <div className="divide-y px-6">
              {sub.items.map((item, itemIdx) => (
                <div key={itemIdx} className="flex justify-between items-center py-4 text-xs font-semibold">
                  <div className="flex gap-3 items-center">
                    <img
                      src={item.image || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=60&q=80'}
                      alt={item.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-50 border"
                    />
                    <div>
                      <p className="font-bold text-slate-800 text-xs">{item.name}</p>
                      <p className="text-[10px] text-slate-400">₹{item.price} x {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-900">₹{item.price * item.quantity}</span>
                </div>
              ))}
            </div>

            {/* Sub Order footer */}
            <div className="bg-slate-50/50 px-6 py-3 flex justify-between text-xs font-semibold text-slate-500">
              <span>Store Subtotal</span>
              <span className="text-slate-850 font-bold">₹{sub.subtotal}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Calculations */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-3 text-xs font-semibold text-slate-650 max-w-sm ml-auto">
        <div className="flex justify-between">
          <span>Items Subtotal</span>
          <span>₹{order.itemsTotal}</span>
        </div>
        {order.discount > 0 && (
          <div className="flex justify-between text-emerald-600">
            <span>Promo Discount</span>
            <span>- ₹{order.discount}</span>
          </div>
        )}
        <div className="flex justify-between text-sm font-black text-slate-900 border-t pt-3">
          <span>Total Paid</span>
          <span>₹{order.totalAmount}</span>
        </div>
      </div>
    </div>
  );
}

export default OrderDetail;
