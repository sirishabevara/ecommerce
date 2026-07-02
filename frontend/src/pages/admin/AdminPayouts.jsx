import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiCheckCircle, FiXCircle, FiDollarSign } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminPayouts() {
  const [payouts, setPayouts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Modal states
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [transactionId, setTransactionId] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [processing, setProcessing] = useState(false);

  const fetchPayouts = async () => {
    try {
      const { data } = await api.get('/admin/payouts');
      setPayouts(data.payouts || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load payouts');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayouts();
  }, []);

  const handleOpenProcessModal = (pay) => {
    setSelectedPayout(pay);
    setTransactionId('');
    setAdminNotes('');
  };

  const handleProcessPayout = async (status) => {
    if (!selectedPayout) return;
    if (status === 'paid' && !transactionId) {
      return toast.error('Transaction ID is required to complete payout');
    }

    setProcessing(true);
    try {
      await api.put(`/admin/payouts/${selectedPayout._id}`, {
        status,
        transactionId,
        adminNotes
      });
      toast.success(`Payout marked as ${status}`);
      setSelectedPayout(null);
      fetchPayouts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Payout operation failed');
    } finally {
      setProcessing(false);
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
      <h1 className="text-xl font-black text-slate-800">Payout Requests Management</h1>

      {payouts.length === 0 ? (
        <div className="bg-white p-12 rounded-3xl text-center border border-slate-100 shadow-sm text-slate-550 font-semibold">
          No payout requests found in the system.
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Request Date</th>
                <th className="table-th">Vendor / Store</th>
                <th className="table-th">Requested Amount</th>
                <th className="table-th">Status</th>
                <th className="table-th">Transaction Info</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-xs font-semibold text-slate-655">
              {payouts.map(pay => (
                <tr key={pay._id}>
                  <td className="table-td text-slate-450">{new Date(pay.createdAt).toLocaleDateString()}</td>
                  <td className="table-td">
                    <p className="font-bold text-slate-850">{pay.vendorId?.storeName || 'Unknown Store'}</p>
                  </td>
                  <td className="table-td font-black text-slate-900">₹{pay.amount}</td>
                  <td className="table-td">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${pay.status === 'completed' || pay.status === 'paid' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : pay.status === 'rejected' ? 'bg-red-50 text-red-705 border border-red-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                      {pay.status}
                    </span>
                  </td>
                  <td className="table-td">
                    {pay.transactionId && <p className="font-mono text-[10px] text-slate-500">ID: {pay.transactionId}</p>}
                    {pay.adminNotes && <p className="text-[10px] text-slate-400 mt-0.5 italic">"{pay.adminNotes}"</p>}
                  </td>
                  <td className="table-td text-right">
                    {pay.status === 'requested' && (
                      <button
                        onClick={() => handleOpenProcessModal(pay)}
                        className="text-primary-600 hover:text-primary-800 inline-flex items-center gap-1 p-1.5 hover:bg-slate-50 rounded-lg"
                      >
                        <FiCheckCircle size={14} /> Process Request
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Process Modal */}
      {selectedPayout && (
        <div className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md space-y-4 animate-scale-in border">
            <h3 className="font-black text-slate-805 text-base flex items-center gap-1"><FiDollarSign /> Process Store Payout</h3>
            <p className="text-xs text-slate-450">Fulfill request of ₹{selectedPayout.amount} for store "{selectedPayout.vendorId?.storeName}"</p>
            
            <div className="space-y-4 pt-2">
              <div>
                <label className="label text-xs">Transaction reference ID *</label>
                <input
                  type="text"
                  placeholder="e.g. TXN123456789"
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  className="input text-xs"
                />
              </div>

              <div>
                <label className="label text-xs">Internal Notes</label>
                <textarea
                  placeholder="Additional transfer notes..."
                  value={adminNotes}
                  onChange={(e) => setAdminNotes(e.target.value)}
                  rows={2}
                  className="input text-xs resize-none"
                />
              </div>

              <div className="flex gap-3 justify-end pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedPayout(null)}
                  className="btn-secondary py-2 text-xs"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => handleProcessPayout('rejected')}
                  disabled={processing}
                  className="btn-secondary text-red-500 hover:bg-red-50 hover:text-red-700 py-2 text-xs font-bold"
                >
                  Reject
                </button>
                <button
                  type="button"
                  onClick={() => handleProcessPayout('paid')}
                  disabled={processing}
                  className="btn-primary py-2 text-xs font-bold"
                >
                  {processing ? 'Processing...' : 'Approve & Pay'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminPayouts;
