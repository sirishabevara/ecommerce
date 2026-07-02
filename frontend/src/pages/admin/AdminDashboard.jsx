import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiUsers, FiTrendingUp, FiShoppingBag, FiLayers, FiAlertCircle, FiCheck, FiX } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [pendingVendors, setPendingVendors] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      const overviewRes = await api.get('/admin/analytics/overview');
      setStats(overviewRes.data.stats || {});
      
      const vendorRes = await api.get('/admin/vendors?status=pending');
      setPendingVendors(vendorRes.data.vendors || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load admin stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const handleApproveReject = async (id, status) => {
    const rate = status === 'approved' ? prompt('Enter Commission Rate (%) for this vendor:', '10') : null;
    if (status === 'approved' && !rate) return;

    try {
      await api.put(`/admin/vendors/${id}/status`, {
        status,
        commissionRate: rate ? Number(rate) : undefined,
        rejectionReason: status === 'rejected' ? 'Application did not meet requirements' : undefined
      });
      toast.success(`Vendor application ${status}`);
      fetchDashboardData();
    } catch (err) {
      toast.error('Operation failed');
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
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-800">Admin Dashboard</h1>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">System online</span>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-750 flex items-center justify-center font-bold">
            <FiTrendingUp size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Gross Merchandise Value (GMV)</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">₹{stats?.gmv || 0}</h3>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center font-bold">
            <FiShoppingBag size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Total Sales Orders</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">{stats?.totalOrders || 0}</h3>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <FiUsers size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Approved Vendors</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">{stats?.totalVendors || 0}</h3>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-750 flex items-center justify-center font-bold">
            <FiLayers size={20} />
          </div>
          <div>
            <p className="text-slate-405 font-bold text-xs uppercase tracking-wider">Total Products</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">{stats?.totalProducts || 0}</h3>
          </div>
        </div>
      </div>

      {/* Pending Vendor Approvals */}
      <div className="bg-white p-6 rounded-3xl border border-slate-105 shadow-sm space-y-4">
        <h2 className="font-bold text-slate-800 text-sm flex items-center gap-2">
          <FiAlertCircle className="text-amber-500" /> Pending Vendor Approvals ({pendingVendors.length})
        </h2>

        {pendingVendors.length === 0 ? (
          <p className="text-xs text-slate-400">No pending vendor applications at this time.</p>
        ) : (
          <div className="divide-y">
            {pendingVendors.map(vend => (
              <div key={vend._id} className="py-4 flex justify-between items-center text-xs">
                <div>
                  <p className="font-bold text-slate-800 text-sm">{vend.storeName}</p>
                  <p className="text-slate-500 mt-0.5">{vend.description}</p>
                  <p className="text-[10px] text-slate-400 mt-1">Applicant: {vend.userId?.name} ({vend.userId?.email})</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => handleApproveReject(vend._id, 'approved')}
                    className="p-2 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 transition-all font-semibold flex items-center gap-1"
                  >
                    <FiCheck /> Approve
                  </button>
                  <button
                    onClick={() => handleApproveReject(vend._id, 'rejected')}
                    className="p-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 transition-all font-semibold flex items-center gap-1"
                  >
                    <FiX /> Reject
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
