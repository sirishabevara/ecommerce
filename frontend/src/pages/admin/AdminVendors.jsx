import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiCheck, FiX, FiEdit } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminVendors() {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const fetchVendors = async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      const { data } = await api.get('/admin/vendors', { params });
      setVendors(data.vendors || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load vendors');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendors();
  }, [statusFilter]);

  const handleUpdateStatus = async (id, status) => {
    let commissionRate;
    let rejectionReason;

    if (status === 'approved') {
      const rate = prompt('Enter Commission Rate (%) for this vendor:', '10');
      if (rate === null) return;
      commissionRate = Number(rate);
    } else if (status === 'rejected') {
      const reason = prompt('Enter Rejection Reason:');
      if (reason === null) return;
      rejectionReason = reason;
    }

    try {
      await api.put(`/admin/vendors/${id}/status`, { status, commissionRate, rejectionReason });
      toast.success(`Vendor status set to ${status}`);
      fetchVendors();
    } catch (err) {
      toast.error('Operation failed');
    }
  };

  const handleEditCommission = async (id, currentRate) => {
    const rate = prompt('Enter New Commission Rate (%):', currentRate);
    if (!rate) return;
    try {
      await api.put(`/admin/vendors/${id}/status`, { status: 'approved', commissionRate: Number(rate) });
      toast.success('Commission rate updated!');
      fetchVendors();
    } catch (err) {
      toast.error('Failed to update commission rate');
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
        <h1 className="text-xl font-black text-slate-800">Vendors Administration</h1>
        
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          <option value="">Filter Status: All</option>
          <option value="approved">Approved Only</option>
          <option value="pending">Pending Only</option>
          <option value="rejected">Rejected Only</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y">
          <thead className="bg-slate-50">
            <tr>
              <th className="table-th">Store Name</th>
              <th className="table-th">Vendor Owner</th>
              <th className="table-th">Joined Date</th>
              <th className="table-th">Commission (%)</th>
              <th className="table-th">Status</th>
              <th className="table-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-xs font-semibold text-slate-650">
            {vendors.map(vend => (
              <tr key={vend._id}>
                <td className="table-td">
                  <p className="font-bold text-slate-800">{vend.storeName}</p>
                  <p className="text-[10px] text-slate-400">{vend.description}</p>
                </td>
                <td className="table-td">
                  <p className="font-bold text-slate-800">{vend.userId?.name || 'Deleted User'}</p>
                  <p className="text-[10px] text-slate-400">{vend.userId?.email}</p>
                </td>
                <td className="table-td text-slate-400">
                  {vend.createdAt ? new Date(vend.createdAt).toLocaleDateString() : 'N/A'}
                </td>
                <td className="table-td">
                  <span className="text-slate-900 font-bold">{vend.commissionRate}%</span>
                  {vend.status === 'approved' && (
                    <button onClick={() => handleEditCommission(vend._id, vend.commissionRate)} className="ml-2 text-slate-400 hover:text-slate-700">
                      <FiEdit size={12} className="inline" />
                    </button>
                  )}
                </td>
                <td className="table-td">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${vend.status === 'approved' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : vend.status === 'rejected' ? 'bg-red-50 text-red-705 border border-red-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                    {vend.status}
                  </span>
                </td>
                <td className="table-td text-right space-x-2">
                  {vend.status !== 'approved' && (
                    <button
                      onClick={() => handleUpdateStatus(vend._id, 'approved')}
                      className="p-1 rounded bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-all font-semibold"
                    >
                      <FiCheck className="inline mr-0.5" /> Approve
                    </button>
                  )}
                  {vend.status === 'pending' && (
                    <button
                      onClick={() => handleUpdateStatus(vend._id, 'rejected')}
                      className="p-1 rounded bg-red-50 text-red-700 hover:bg-red-100 transition-all font-semibold"
                    >
                      <FiX className="inline mr-0.5" /> Reject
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

export default AdminVendors;
