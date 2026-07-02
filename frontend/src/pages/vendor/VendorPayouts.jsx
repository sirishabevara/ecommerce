import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiDollarSign, FiPlusCircle, FiList } from 'react-icons/fi';
import toast from 'react-hot-toast';

function VendorPayouts() {
  const [balance, setBalance] = useState(0);
  const [payouts, setPayouts] = useState([]);
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  const fetchPayoutDetails = async () => {
    try {
      const { data } = await api.get('/payouts/me');
      setPayouts(data.payouts || []);
      setBalance(data.balance || 0);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load payouts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayoutDetails();
  }, []);

  const handleRequestPayout = async (e) => {
    e.preventDefault();
    if (!amount || Number(amount) <= 0) return toast.error('Enter a valid payout amount');
    if (Number(amount) > balance) return toast.error('Requested amount exceeds available balance');

    setRequesting(true);
    try {
      await api.post('/payouts', { amount: Number(amount), period: new Date().toLocaleString('default', { month: 'long', year: 'numeric' }) });
      toast.success('Payout request submitted successfully!');
      setAmount('');
      fetchPayoutDetails();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payout request failed');
    } finally {
      setRequesting(false);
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
      {/* Overview & Request Form */}
      <div className="lg:col-span-1 space-y-6">
        <div className="card p-6 bg-gradient-to-br from-indigo-900 via-indigo-950 to-slate-900 border border-slate-800 text-white rounded-3xl relative overflow-hidden shadow-xl">
          <div className="absolute -right-6 -bottom-6 w-20 h-20 rounded-full bg-white/5" />
          <p className="text-indigo-200 font-bold text-xs uppercase tracking-widest">Withdrawable Balance</p>
          <h3 className="text-3xl font-black mt-2">₹{balance}</h3>
        </div>

        {/* Request Payout Form */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5"><FiPlusCircle /> Request Payout</h3>
          {balance > 0 ? (
            <form onSubmit={handleRequestPayout} className="space-y-4">
              <div>
                <label className="label text-xs">Payout Amount (₹)</label>
                <input
                  type="number"
                  placeholder="e.g. 5000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  max={balance}
                  className="input text-xs"
                />
              </div>
              <button
                type="submit"
                disabled={requesting}
                className="btn-primary w-full py-2.5 text-xs font-bold"
              >
                {requesting ? 'Requesting...' : 'Request Payout'}
              </button>
            </form>
          ) : (
            <p className="text-xs text-slate-400">You need a positive store balance to request withdrawals.</p>
          )}
        </div>
      </div>

      {/* Payout History */}
      <div className="lg:col-span-2 space-y-6">
        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2"><FiList /> Payout History</h2>

        {payouts.length === 0 ? (
          <div className="bg-white p-12 rounded-3xl text-center border border-slate-100 shadow-sm text-slate-500 font-semibold">
            No payouts requested yet.
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
            <table className="min-w-full divide-y">
              <thead className="bg-slate-50">
                <tr>
                  <th className="table-th">Request Date</th>
                  <th className="table-th">Period</th>
                  <th className="table-th">Amount (₹)</th>
                  <th className="table-th">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y text-xs font-semibold text-slate-650">
                {payouts.map(pay => (
                  <tr key={pay._id}>
                    <td className="table-td text-slate-400">{new Date(pay.createdAt).toLocaleDateString()}</td>
                    <td className="table-td uppercase">{pay.period || 'Current'}</td>
                    <td className="table-td font-black text-slate-850">₹{pay.amount}</td>
                    <td className="table-td">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${pay.status === 'completed' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : pay.status === 'rejected' ? 'bg-red-50 text-red-705 border border-red-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                        {pay.status}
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

export default VendorPayouts;
