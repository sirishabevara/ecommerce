import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiTrendingUp, FiShoppingBag, FiDollarSign, FiAward, FiStar } from 'react-icons/fi';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';

function AdminAnalytics() {
  const [salesData, setSalesData] = useState([]);
  const [topVendors, setTopVendors] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [period, setPeriod] = useState('30d');
  const [loading, setLoading] = useState(true);

  const fetchAnalyticsData = async () => {
    setLoading(true);
    try {
      const [salesRes, vendorsRes, productsRes] = await Promise.all([
        api.get(`/admin/analytics/sales?period=${period}`),
        api.get('/admin/analytics/top-vendors'),
        api.get('/admin/analytics/top-products')
      ]);
      setSalesData(salesRes.data.data || []);
      setTopVendors(vendorsRes.data.vendors || []);
      setTopProducts(productsRes.data.products || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalyticsData();
  }, [period]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[500px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 gap-4">
        <h1 className="text-xl font-black text-slate-805">Marketplace Analytics</h1>
        
        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          className="border border-slate-205 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
        </select>
      </div>

      {/* Main Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><FiDollarSign /> Gross Revenue (₹)</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={salesData}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Line type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} dot={{ r: 3 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><FiShoppingBag /> Order Count Trends</h2>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={salesData}>
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} />
                <YAxis stroke="#94a3b8" fontSize={10} tickLine={false} />
                <Tooltip />
                <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} barSize={25} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Performers Lists */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Vendors */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><FiAward className="text-amber-500" /> Top Vendors by Revenue</h2>
          <div className="divide-y text-xs font-semibold text-slate-655">
            {topVendors.length === 0 ? (
              <p className="text-slate-400 py-3">No data available.</p>
            ) : (
              topVendors.map((v, idx) => (
                <div key={v._id} className="py-3 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-slate-50 border flex items-center justify-center font-bold text-slate-500">{idx + 1}</span>
                    <div>
                      <p className="font-bold text-slate-850">{v.storeName}</p>
                      <p className="text-[10px] text-slate-400">Owner: {v.userId?.name}</p>
                    </div>
                  </div>
                  <span className="font-black text-slate-900">₹{v.totalRevenue || 0}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Top Products */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><FiStar className="text-yellow-500" /> Best Sellers</h2>
          <div className="divide-y text-xs font-semibold text-slate-655">
            {topProducts.length === 0 ? (
              <p className="text-slate-400 py-3">No data available.</p>
            ) : (
              topProducts.map((p, idx) => (
                <div key={p._id} className="py-3 flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 rounded bg-slate-50 border flex items-center justify-center font-bold text-slate-500">{idx + 1}</span>
                    <div>
                      <p className="font-bold text-slate-850">{p.name}</p>
                      <p className="text-[10px] text-slate-400">Store: {p.vendorId?.storeName}</p>
                    </div>
                  </div>
                  <span className="font-bold text-slate-500">Sold: <span className="text-slate-900 font-black">{p.totalSold || 0}</span> units</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default AdminAnalytics;
