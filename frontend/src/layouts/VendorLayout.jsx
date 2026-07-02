import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { FiShoppingBag, FiGrid, FiShoppingCart, FiDollarSign, FiTag, FiUser, FiLogOut, FiHome, FiBarChart2 } from 'react-icons/fi';

function VendorLayout() {
  const { user, vendor } = useSelector(s => s.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const navLinks = [
    { to: '/vendor/dashboard', icon: <FiBarChart2 size={16} />, label: 'Dashboard' },
    { to: '/vendor/products', icon: <FiGrid size={16} />, label: 'Products' },
    { to: '/vendor/orders', icon: <FiShoppingCart size={16} />, label: 'Orders' },
    { to: '/vendor/payouts', icon: <FiDollarSign size={16} />, label: 'Payouts' },
    { to: '/vendor/coupons', icon: <FiTag size={16} />, label: 'Coupons' },
    { to: '/vendor/profile', icon: <FiUser size={16} />, label: 'Store Settings' },
  ];

  return (
    <div className="flex min-h-screen bg-gray-50">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-gray-200 flex flex-col shadow-sm fixed h-full z-30">
        {/* Logo */}
        <div className="px-6 py-5 border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2 group">
            <FiShoppingBag className="text-amber-500" size={20} />
            <div>
              <span className="text-base font-bold text-gray-900">Vendor Portal</span>
              <p className="text-[10px] text-gray-400 font-medium">ShopEasy Marketplace</p>
            </div>
          </Link>
        </div>

        {/* Store Info */}
        <div className="px-4 py-3 bg-amber-50 border-b border-amber-100 mx-3 mt-3 rounded-xl">
          <p className="text-[10px] font-bold text-amber-600 uppercase tracking-wider">Active Store</p>
          <p className="text-sm font-bold text-gray-800 mt-0.5 truncate">{vendor?.storeName || user?.name || 'My Store'}</p>
        </div>

        {/* Nav Links */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navLinks.map(link => (
            <NavLink
              key={link.to}
              to={link.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-amber-50 text-amber-700 font-semibold border border-amber-200'
                    : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                }`
              }
            >
              {link.icon}
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Bottom section */}
        <div className="px-3 py-4 border-t border-gray-100 space-y-1">
          <Link to="/" className="flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all">
            <FiHome size={16} /> View Storefront
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 transition-all"
          >
            <FiLogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 p-8 min-h-screen overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}

export default VendorLayout;
