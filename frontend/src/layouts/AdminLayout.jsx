import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { FiUsers, FiShoppingBag, FiLayers, FiDollarSign, FiPercent, FiTrendingUp, FiLogOut, FiGrid, FiUser } from 'react-icons/fi';

function AdminLayout() {
  const { user } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-100 p-4 flex flex-col shadow-xl">
        <div className="flex items-center gap-2 px-2 py-4 mb-6">
          <div className="w-8 h-8 rounded-lg bg-primary-500 flex items-center justify-center font-bold text-white">A</div>
          <span className="text-xl font-bold tracking-tight text-white">Admin Central</span>
        </div>
        
        <nav className="flex-1 space-y-1">
          <NavLink to="/admin/dashboard" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiGrid size={18} /> Dashboard
          </NavLink>
          <NavLink to="/admin/vendors" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiUsers size={18} /> Vendors
          </NavLink>
          <NavLink to="/admin/users" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiUser size={18} /> Users
          </NavLink>
          <NavLink to="/admin/products" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiShoppingBag size={18} /> Products
          </NavLink>
          <NavLink to="/admin/orders" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiShoppingBag size={18} /> Orders
          </NavLink>
          <NavLink to="/admin/categories" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiLayers size={18} /> Categories
          </NavLink>
          <NavLink to="/admin/coupons" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiPercent size={18} /> Coupons
          </NavLink>
          <NavLink to="/admin/payouts" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiDollarSign size={18} /> Payouts
          </NavLink>
          <NavLink to="/admin/analytics" className={({ isActive }) => `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 ${isActive ? 'bg-primary-600 text-white shadow-lg shadow-primary-900/30' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'}`}>
            <FiTrendingUp size={18} /> Analytics
          </NavLink>
        </nav>

        {/* User Info & Logout */}
        <div className="mt-auto border-t border-slate-800 pt-4">
          <div className="flex items-center gap-3 px-2 mb-4">
            <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 font-bold border border-slate-700">
              {user?.name?.[0]?.toUpperCase() || 'A'}
            </div>
            <div>
              <p className="text-sm font-semibold text-slate-200">{user?.name || 'Administrator'}</p>
              <span className="text-xs text-slate-500 capitalize">{user?.role || 'admin'}</span>
            </div>
          </div>
          <button onClick={handleLogout} className="flex w-full items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-400 hover:bg-red-950/30 hover:text-red-300 transition-all duration-200">
            <FiLogOut size={18} /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-100 flex items-center justify-between px-8 shadow-sm">
          <h1 className="text-lg font-semibold text-slate-800 capitalize">Marketplace Control Panel</h1>
          <div className="flex items-center gap-4">
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">System Online</span>
          </div>
        </header>
        <main className="flex-1 p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default AdminLayout;
