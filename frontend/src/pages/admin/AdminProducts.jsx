import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiCheck, FiX, FiTrash2 } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/products', { params });
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, [statusFilter]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await api.put(`/admin/products/${id}/status`, { status });
      toast.success(`Product status updated to ${status}`);
      fetchProducts();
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
        <h1 className="text-xl font-black text-slate-800">Products Catalog Moderation</h1>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-205 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
        >
          <option value="">Filter Status: All</option>
          <option value="active">Active Only</option>
          <option value="draft">Drafts Only</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y">
          <thead className="bg-slate-50">
            <tr>
              <th className="table-th">Product details</th>
              <th className="table-th">Store / Seller</th>
              <th className="table-th">Category</th>
              <th className="table-th">Price (₹)</th>
              <th className="table-th">Status</th>
              <th className="table-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-xs font-semibold text-slate-650">
            {products.map(prod => (
              <tr key={prod._id}>
                <td className="table-td flex items-center gap-3">
                  <img
                    src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=50&q=80'}
                    alt={prod.name}
                    className="w-10 h-10 rounded-lg object-cover bg-slate-50 border border-slate-100"
                  />
                  <div>
                    <p className="font-bold text-slate-800">{prod.name}</p>
                    <p className="text-[10px] text-slate-400">Stock: {prod.stock}</p>
                  </div>
                </td>
                <td className="table-td font-bold text-primary-700">{prod.vendorId?.storeName || 'Unassigned'}</td>
                <td className="table-td capitalize">{prod.categoryId?.name || 'Unassigned'}</td>
                <td className="table-td text-slate-900 font-bold">₹{prod.discountPrice || prod.price}</td>
                <td className="table-td">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${prod.status === 'active' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                    {prod.status}
                  </span>
                </td>
                <td className="table-td text-right space-x-2">
                  {prod.status !== 'active' ? (
                    <button
                      onClick={() => handleUpdateStatus(prod._id, 'active')}
                      className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-all font-semibold"
                    >
                      <FiCheck className="inline mr-0.5" /> Activate
                    </button>
                  ) : (
                    <button
                      onClick={() => handleUpdateStatus(prod._id, 'draft')}
                      className="p-1 rounded bg-amber-50 text-amber-700 hover:bg-amber-100 transition-all font-semibold"
                    >
                      <FiX className="inline mr-0.5" /> Deactivate
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminProducts;
