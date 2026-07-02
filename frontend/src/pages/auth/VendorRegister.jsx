import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, login, setVendor } from '../../store/slices/authSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';

function VendorRegister() {
  const { user } = useSelector(s => s.auth);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [taxId, setTaxId] = useState('');
  const [phone, setPhone] = useState('');

  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!storeName || !description) {
      return toast.error('Please fill store name and description');
    }

    setLoading(true);
    try {
      let activeUser = user;

      // 1. If not logged in, register customer first
      if (!activeUser) {
        if (!name || !email || !password) {
          setLoading(false);
          return toast.error('Please complete user registration fields');
        }
        
        const regAction = await dispatch(register({ name, email, password, role: 'customer' }));
        if (register.fulfilled.match(regAction)) {
          // login
          const loginAction = await dispatch(login({ email, password }));
          if (login.fulfilled.match(loginAction)) {
            activeUser = loginAction.payload.user;
          } else {
            throw new Error('Auto-login failed after registration');
          }
        } else {
          throw new Error(regAction.payload || 'Registration failed');
        }
      }

      // 2. Submit vendor registration
      const { data } = await api.post('/vendors/register', {
        storeName,
        description,
        businessDetails: { taxId, phone }
      });

      if (data.success) {
        toast.success('Vendor profile created! Role updated to Vendor.');
        dispatch(setVendor(data.vendor));
        navigate('/vendor/dashboard');
      }
    } catch (err) {
      toast.error(err.message || 'Vendor application failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white tracking-tight">Vendor Application</h2>
        <p className="text-sm text-slate-400 mt-2">Start selling to thousands of customers</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* If user is not logged in, get credentials first */}
        {!user && (
          <div className="space-y-4 border-b border-slate-800 pb-4 mb-4">
            <h3 className="text-sm font-semibold text-amber-400 mb-2">Account Registration</h3>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                placeholder="Jane Doe"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                placeholder="jane@store.com"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                placeholder="••••••••"
              />
            </div>
          </div>
        )}

        <h3 className="text-sm font-semibold text-amber-400 mb-2">Store Details</h3>
        
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Store Name</label>
          <input
            type="text"
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
            placeholder="SuperTech Electronics"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Store Description</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none"
            placeholder="Tell us what you sell..."
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Business Tax ID</label>
            <input
              type="text"
              value={taxId}
              onChange={(e) => setTaxId(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              placeholder="GSTINXXXXX"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Store Phone</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              placeholder="+91 98765 43210"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-amber-600 hover:bg-amber-500 active:bg-amber-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-amber-950/20 disabled:opacity-50 mt-6"
        >
          {loading ? 'Submitting Application...' : 'Apply & Launch Store'}
        </button>
      </form>

      <div className="mt-6 text-center">
        <p className="text-sm text-slate-400">
          Already have a seller or customer account?{' '}
          <Link to="/login" className="text-amber-400 font-semibold hover:underline">
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default VendorRegister;
