import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiShoppingBag, FiCreditCard, FiInfo } from 'react-icons/fi';
import toast from 'react-hot-toast';

function VendorProfile() {
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [bannerUrl, setBannerUrl] = useState('');

  // Payout Details
  const [bankName, setBankName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');

  // Policies
  const [shippingPolicy, setShippingPolicy] = useState('');
  const [refundPolicy, setRefundPolicy] = useState('');

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchVendorProfile = async () => {
      try {
        const { data } = await api.get('/vendors/me');
        const v = data.vendor || {};
        setStoreName(v.storeName || '');
        setDescription(v.description || '');
        setLogoUrl(v.logoUrl || '');
        setBannerUrl(v.bannerUrl || '');

        setBankName(v.payoutDetails?.bankName || '');
        setAccountNumber(v.payoutDetails?.accountNumber || '');
        setIfscCode(v.payoutDetails?.ifscCode || '');

        setShippingPolicy(v.policies?.shipping || '');
        setRefundPolicy(v.policies?.refund || '');
      } catch (err) {
        console.error(err);
        toast.error('Failed to load vendor profile');
      } finally {
        setLoading(false);
      }
    };
    fetchVendorProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdating(true);
    try {
      await api.put('/vendors/me', {
        storeName,
        description,
        logoUrl,
        bannerUrl,
        payoutDetails: { bankName, accountNumber, ifscCode },
        policies: { shipping: shippingPolicy, refund: refundPolicy }
      });
      toast.success('Vendor profile updated successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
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
    <div className="max-w-4xl mx-auto space-y-6 pb-12 animate-fade-in">
      <h1 className="text-2xl font-black text-slate-800">Store Profile settings</h1>

      <form onSubmit={handleUpdateProfile} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        
        {/* Basic settings */}
        <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
          <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b pb-3"><FiShoppingBag /> Branding & Details</h2>
          <div>
            <label className="label text-xs">Store Name</label>
            <input type="text" value={storeName} onChange={(e) => setStoreName(e.target.value)} className="input text-xs" />
          </div>
          <div>
            <label className="label text-xs">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="input text-xs resize-none" />
          </div>
          <div>
            <label className="label text-xs">Logo URL</label>
            <input type="text" value={logoUrl} onChange={(e) => setLogoUrl(e.target.value)} className="input text-xs" placeholder="https://..." />
          </div>
          <div>
            <label className="label text-xs">Banner URL</label>
            <input type="text" value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} className="input text-xs" placeholder="https://..." />
          </div>
        </div>

        {/* Banking and Policies settings */}
        <div className="space-y-6">
          {/* Payout Details */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b pb-3"><FiCreditCard /> Payout Account details</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="label text-xs">Bank Name</label>
                <input type="text" value={bankName} onChange={(e) => setBankName(e.target.value)} className="input text-xs" placeholder="HDFC Bank" />
              </div>
              <div>
                <label className="label text-xs">Account Number</label>
                <input type="text" value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} className="input text-xs" />
              </div>
              <div>
                <label className="label text-xs">IFSC Code</label>
                <input type="text" value={ifscCode} onChange={(e) => setIfscCode(e.target.value)} className="input text-xs" placeholder="HDFC0001234" />
              </div>
            </div>
          </div>

          {/* Policies */}
          <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-4">
            <h2 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b pb-3"><FiInfo /> Shipping & Return Policies</h2>
            <div>
              <label className="label text-xs">Shipping Policy</label>
              <textarea value={shippingPolicy} onChange={(e) => setShippingPolicy(e.target.value)} rows={2} className="input text-xs resize-none" placeholder="Standard delivery in..." />
            </div>
            <div>
              <label className="label text-xs">Return/Refund Policy</label>
              <textarea value={refundPolicy} onChange={(e) => setRefundPolicy(e.target.value)} rows={2} className="input text-xs resize-none" placeholder="Easy returns within..." />
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="md:col-span-2">
          <button type="submit" disabled={updating} className="btn-primary w-full py-3 font-black rounded-xl">
            {updating ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default VendorProfile;
