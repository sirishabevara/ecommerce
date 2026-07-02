import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiPlus, FiPercent, FiCalendar, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';

function VendorCoupons() {
  const [coupons, setCoupons] = useState([]);
  const [loading, setLoading] = useState(true);

  // Form states for creating a new coupon
  const [code, setCode] = useState('');
  const [type, setType] = useState('percentage');
  const [value, setValue] = useState('');
  const [minOrderValue, setMinOrderValue] = useState('');
  const [maxDiscount, setMaxDiscount] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchCoupons = async () => {
    try {
      const { data } = await api.get('/coupons');
      setCoupons(data.coupons || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load coupons');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, []);

  const handleCreateCoupon = async (e) => {
    e.preventDefault();
    if (!code || !value || !expiryDate) {
      return toast.error('Code, value and expiry date are required');
    }

    setSubmitting(true);
    try {
      await api.post('/coupons', {
        code: code.trim().toUpperCase(),
        type,
        value: Number(value),
        minOrderValue: minOrderValue ? Number(minOrderValue) : undefined,
        maxDiscount: maxDiscount ? Number(maxDiscount) : undefined,
        expiryDate: new Date(expiryDate)
      });
      toast.success('Coupon created successfully!');
      setCode('');
      setValue('');
      setMinOrderValue('');
      setMaxDiscount('');
      setExpiryDate('');
      fetchCoupons();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to create coupon');
    } finally {
      setSubmitting(false);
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
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12 animate-fade-in">
      {/* Create Coupon Panel */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit space-y-4">
        <h3 className="font-bold text-slate-805 text-sm flex items-center gap-1.5 border-b pb-3">
          <FiPlus /> Add Store Coupon
        </h3>
        <form onSubmit={handleCreateCoupon} className="space-y-4">
          <div>
            <label className="label text-xs">Coupon Code *</label>
            <input
              type="text"
              placeholder="e.g. FIFTYOFF"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              className="input text-xs uppercase"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label text-xs">Discount Type</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="percentage">Percentage (%)</option>
                <option value="flat">Flat Amount (₹)</option>
              </select>
            </div>
            <div>
              <label className="label text-xs">Value *</label>
              <input
                type="number"
                placeholder={type === 'percentage' ? '10' : '100'}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className="input text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label text-xs">Min. Order Value (₹)</label>
              <input
                type="number"
                placeholder="500"
                value={minOrderValue}
                onChange={(e) => setMinOrderValue(e.target.value)}
                className="input text-xs"
              />
            </div>
            <div>
              <label className="label text-xs">Max. Discount (₹)</label>
              <input
                type="number"
                placeholder="200"
                value={maxDiscount}
                disabled={type === 'flat'}
                className="input text-xs disabled:bg-slate-50 disabled:text-slate-400"
              />
            </div>
          </div>

          <div>
            <label className="label text-xs">Expiry Date *</label>
            <input
              type="date"
              value={expiryDate}
              onChange={(e) => setExpiryDate(e.target.value)}
              className="input text-xs"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="btn-primary w-full py-2.5 text-xs font-bold"
          >
            {submitting ? 'Creating...' : 'Create Coupon'}
          </button>
        </form>
      </div>

      {/* Coupons History List */}
      <div className="lg:col-span-2 space-y-6">
        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2"><FiPercent /> Active Coupons</h2>

        {coupons.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center border border-slate-105 shadow-sm text-slate-500 font-semibold">
            No active coupons for your store.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-th">Code</th>
                  <th className="table-th">Discount</th>
                  <th className="table-th">Min. Order</th>
                  <th className="table-th">Expiry</th>
                  <th className="table-th">Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y text-xs font-semibold text-slate-650">
                {coupons.map(coup => (
                  <tr key={coup._id}>
                    <td className="table-td font-bold text-slate-900 font-mono">{coup.code}</td>
                    <td className="table-td">
                      {coup.type === 'percentage' ? `${coup.value}%` : `₹${coup.value}`} Off
                    </td>
                    <td className="table-td">₹{coup.minOrderValue || 0}</td>
                    <td className="table-td text-slate-450">{new Date(coup.expiryDate).toLocaleDateString()}</td>
                    <td className="table-td">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] uppercase font-black ${coup.scope === 'platform' ? 'bg-primary-50 text-primary-750 border border-primary-200' : 'bg-amber-50 text-amber-750 border border-amber-200'}`}>
                        {coup.scope}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default VendorCoupons;
