import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiEdit, FiShoppingCart } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/orders', { params });
      setOrders(data.orders || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load orders');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [statusFilter]);

  const handleUpdateStatus = async (id, currentStatus) => {
    const status = prompt('Enter New Status (confirmed, shipped, delivered, cancelled):', currentStatus);
    if (!status) return;

    try {
      await api.put(`/admin/orders/${id}/status`, { status: status.toLowerCase().trim() });
      toast.success('Order status updated!');
      fetchOrders();
    } catch (err) {
      toast.error('Failed to update status');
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
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 gap-4">
        <h1 className="text-xl font-black text-slate-800">Orders Logistics management</h1>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-205 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
        >
          <option value="">Filter Status: All</option>
          <option value="confirmed">Confirmed</option>
          <option value="shipped">Shipped</option>
          <option value="delivered">Delivered</option>
          <option value="cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-105 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y">
          <thead className="bg-slate-50">
            <tr>
              <th className="table-th">Order ID</th>
              <th className="table-th">Customer details</th>
              <th className="table-th">Sub-orders (Vendors count)</th>
              <th className="table-th">Total (₹)</th>
              <th className="table-th">Status</th>
              <th className="table-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-xs font-semibold text-slate-650">
            {orders.map(ord => (
              <tr key={ord._id}>
                <td className="table-td font-bold text-slate-900">#{ord.orderNumber || ord._id.slice(-6).toUpperCase()}</td>
                <td className="table-td">
                  <p className="font-bold text-slate-800">{ord.userId?.name}</p>
                  <p className="text-[10px] text-slate-400">{ord.userId?.email}</p>
                </td>
                <td className="table-td font-bold text-slate-500">
                  {ord.subOrders?.length || 0} Stores split
                </td>
                <td className="table-td font-black text-slate-900">₹{ord.totalAmount}</td>
                <td className="table-td">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${ord.status === 'delivered' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                    {ord.status}
                  </span>
                </td>
                <td className="table-td text-right">
                  <button
                    onClick={() => handleUpdateStatus(ord._id, ord.status)}
                    className="text-primary-655 hover:text-primary-850 inline-flex items-center gap-1 p-1.5 hover:bg-slate-50 rounded-lg"
                  >
                    <FiEdit size={14} /> Update status
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminOrders;
