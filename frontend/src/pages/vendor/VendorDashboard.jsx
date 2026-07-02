import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiTrendingUp, FiShoppingBag, FiLayers, FiDollarSign } from 'react-icons/fi';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

function VendorDashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [statsRes, ordersRes] = await Promise.all([
          api.get('/vendors/me/stats'),
          api.get('/vendors/me/orders?limit=5')
        ]);
        setStats(statsRes.data.stats || {});
        setRecentOrders(ordersRes.data.orders || []);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
      </div>
    );
  }

  // Sample chart data based on stats
  const chartData = [
    { name: 'Revenue', value: stats?.totalRevenue || 0 },
    { name: 'Balance', value: stats?.balance || 0 },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-800">Store Dashboard</h1>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">Store active</span>
      </div>

      {/* Grid Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-primary-50 text-primary-650 flex items-center justify-center font-bold">
            <FiDollarSign size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Total Revenue</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">₹{stats?.totalRevenue || 0}</h3>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
            <FiTrendingUp size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Withdrawable Balance</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">₹{stats?.balance || 0}</h3>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center font-bold">
            <FiShoppingBag size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Total Sales Orders</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">{stats?.totalOrders || 0}</h3>
          </div>
        </div>

        <div className="card p-6 flex items-center gap-4 bg-white border border-slate-100 shadow-sm">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center font-bold">
            <FiLayers size={20} />
          </div>
          <div>
            <p className="text-slate-400 font-bold text-xs uppercase tracking-wider">Active Products</p>
            <h3 className="text-xl font-black text-slate-900 mt-1">{stats?.totalProducts || 0}</h3>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Charts panel */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm">Earnings Overview</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={11} tickLine={false} />
                <Tooltip cursor={{ fill: '#f8fafc' }} />
                <Bar dataKey="value" fill="#3b82f6" radius={[8, 8, 0, 0]} barSize={45} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent orders */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm">Recent Orders</h2>
          {recentOrders.length === 0 ? (
            <p className="text-slate-400 text-xs">No orders received yet.</p>
          ) : (
            <div className="divide-y space-y-3">
              {recentOrders.map(order => (
                <div key={order._id} className="pt-3 flex justify-between items-center text-xs">
                  <div>
                    <p className="font-bold text-slate-800">Order #{order._id.slice(-6).toUpperCase()}</p>
                    <p className="text-slate-405">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <span className="font-bold text-slate-900">₹{order.totalAmount}</span>
                </div>
              ))}
            </div>
          )}
          <Link to="/vendor/orders" className="btn-secondary w-full py-2 text-xs font-bold text-center block">
            Manage Orders
          </Link>
        </div>
      </div>
    </div>
  );
}

export default VendorDashboard;
