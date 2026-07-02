import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiEye, FiEdit, FiClock } from 'react-icons/fi';
import toast from 'react-hot-toast';

function VendorOrders() {
  const [orders, setOrders] = useState([]);
  const [vendorProfile, setVendorProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  // Status edit modal states
  const [selectedSubOrder, setSelectedSubOrder] = useState(null);
  const [newStatus, setNewStatus] = useState('');
  const [trackingInfo, setTrackingInfo] = useState('');
  const [updating, setUpdating] = useState(false);

  const fetchVendorProfileAndOrders = async () => {
    try {
      const profRes = await api.get('/vendors/me');
      setVendorProfile(profRes.data.vendor);
      const ordersRes = await api.get('/vendors/me/orders');
      setOrders(ordersRes.data.orders || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load store orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorProfileAndOrders();
  }, []);

  const handleOpenStatusModal = (orderId, subOrder) => {
    setSelectedSubOrder({ orderId, ...subOrder });
    setNewStatus(subOrder.status);
    setTrackingInfo(subOrder.trackingInfo || '');
  };

  const handleUpdateStatus = async (e) => {
    e.preventDefault();
    if (!selectedSubOrder) return;

    setUpdating(true);
    try {
      await api.put(`/vendors/me/orders/${selectedSubOrder.orderId}/suborders/${selectedSubOrder._id}`, {
        status: newStatus,
        trackingInfo
      });
      toast.success('Sub-order status updated!');
      setSelectedSubOrder(null);
      fetchVendorProfileAndOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in relative">
      <h1 className="text-2xl font-black text-slate-800">Store Orders</h1>

      {orders.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center border border-slate-100 shadow-sm text-slate-500 font-semibold">
          No orders received for your store yet.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Order ID</th>
                <th className="table-th">Customer</th>
                <th className="table-th">Items Ordered</th>
                <th className="table-th">My Subtotal</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-xs font-semibold text-slate-650">
              {orders.map(ord => {
                // Find suborder that belongs to this vendor
                const sub = ord.subOrders.find(s => s.vendorId.toString() === vendorProfile?._id.toString());
                if (!sub) return null;

                return (
                  <tr key={ord._id}>
                    <td className="table-td font-bold text-slate-800">#{ord._id.slice(-6).toUpperCase()}</td>
                    <td className="table-td">
                      <p className="font-bold text-slate-800">{ord.userId?.name}</p>
                      <p className="text-[10px] text-slate-400">{ord.userId?.email}</p>
                    </td>
                    <td className="table-td">
                      <div className="space-y-1">
                        {sub.items.map((item, idx) => (
                          <p key={idx} className="text-slate-600 text-xs">
                            {item.name} <span className="text-slate-400">(x{item.quantity})</span>
                          </p>
                        ))}
                      </div>
                    </td>
                    <td className="table-td font-bold text-slate-900">₹{sub.subtotal}</td>
                    <td className="table-td">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${sub.status === 'delivered' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                        {sub.status}
                      </span>
                      {sub.trackingInfo && <p className="text-[9px] text-slate-400 mt-1 font-mono">Tracking: {sub.trackingInfo}</p>}
                    </td>
                    <td className="table-td text-right">
                      <button
                        onClick={() => handleOpenStatusModal(ord._id, sub)}
                        className="text-primary-600 hover:text-primary-800 inline-flex items-center gap-1 p-1.5 hover:bg-slate-50 rounded-lg"
                      >
                        <FiEdit size={14} /> Update
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Edit Status Modal */}
      {selectedSubOrder && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl border p-6 w-full max-w-md space-y-4 animate-scale-in">
            <h3 className="font-black text-slate-800 text-base">Update Sub-Order Status</h3>
            <p className="text-xs text-slate-405">Configure fulfillment details for items in Order #{selectedSubOrder.orderId.slice(-6).toUpperCase()}</p>
            
            <form onSubmit={handleUpdateStatus} className="space-y-4">
              <div>
                <label className="label text-xs">Order Status</label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="pending">Pending</option>
                  <option value="processing">Processing</option>
                  <option value="shipped">Shipped</option>
                  <option value="delivered">Delivered</option>
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              <div>
                <label className="label text-xs">Tracking Information (Optional)</label>
                <input
                  type="text"
                  value={trackingInfo}
                  onChange={(e) => setTrackingInfo(e.target.value)}
                  className="input text-xs"
                  placeholder="e.g. DHL Express: 12345678"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSubOrder(null)}
                  className="btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="btn-primary py-2 text-xs font-bold"
                >
                  {updating ? 'Updating...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default VendorOrders;
