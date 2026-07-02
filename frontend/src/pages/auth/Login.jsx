import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading } = useSelector(s => s.auth);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill in all fields');
    
    const resultAction = await dispatch(login({ email, password }));
    if (login.fulfilled.match(resultAction)) {
      toast.success('Logged in successfully!');
      const role = resultAction.payload.user.role;
      if (role === 'admin') navigate('/admin/dashboard');
      else if (role === 'vendor') navigate('/vendor/dashboard');
      else navigate('/');
    }
  };

  const handleQuickFill = (role) => {
    if (role === 'admin') {
      setEmail('admin@marketplace.com');
      setPassword('password123');
    } else if (role === 'vendor') {
      setEmail('vendor1@test.com');
      setPassword('password123');
    } else if (role === 'customer') {
      setEmail('customer@test.com');
      setPassword('password123');
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold text-white tracking-tight">Welcome Back</h2>
        <p className="text-sm text-slate-400 mt-2">Sign in to manage your marketplace account</p>
      </div>

      {/* Quick fill buttons for testing */}
      <div className="mb-6 bg-slate-950/60 p-3 rounded-2xl border border-slate-800">
        <p className="text-xs text-slate-500 font-semibold mb-2 text-center uppercase tracking-wider">Quick Fill Test Accounts</p>
        <div className="grid grid-cols-3 gap-2">
          <button type="button" onClick={() => handleQuickFill('admin')} className="text-xs font-semibold px-2 py-1.5 rounded-lg bg-red-950/40 text-red-400 hover:bg-red-900/30 transition-all border border-red-900/30">
            Admin
          </button>
          <button type="button" onClick={() => handleQuickFill('vendor')} className="text-xs font-semibold px-2 py-1.5 rounded-lg bg-amber-950/40 text-amber-400 hover:bg-amber-900/30 transition-all border border-amber-900/30">
            Vendor
          </button>
          <button type="button" onClick={() => handleQuickFill('customer')} className="text-xs font-semibold px-2 py-1.5 rounded-lg bg-blue-950/40 text-blue-400 hover:bg-blue-900/30 transition-all border border-blue-900/30">
            Customer
          </button>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            placeholder="name@example.com"
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1">
            <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider">Password</label>
          </div>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-white placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
            placeholder="••••••••"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-primary-600 hover:bg-primary-500 active:bg-primary-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-lg shadow-primary-950/20 disabled:opacity-50 mt-6"
        >
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>

      <div className="mt-6 text-center space-y-2">
        <p className="text-sm text-slate-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-primary-400 font-semibold hover:underline">
            Register as Customer
          </Link>
        </p>
        <p className="text-sm text-slate-400">
          Want to sell on ShopEasy?{' '}
          <Link to="/vendor/apply" className="text-amber-400 font-semibold hover:underline">
            Apply as Vendor
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Login;
