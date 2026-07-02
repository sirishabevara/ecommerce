import { Outlet, NavLink, Link, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';
import { FiShoppingCart, FiUser, FiLogOut, FiHeart, FiShoppingBag, FiHome, FiGrid, FiList } from 'react-icons/fi';

function CustomerLayout() {
  const { user } = useSelector(s => s.auth);
  const { items } = useSelector(s => s.cart);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  const cartCount = items?.reduce((sum, i) => sum + (i.quantity || 0), 0) || 0;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <span className="text-2xl font-extrabold bg-gradient-to-r from-primary-600 to-indigo-600 bg-clip-text text-transparent">
                ShopEasy
              </span>
            </Link>

            {/* Main Nav */}
            <nav className="hidden md:flex items-center gap-1">
              <NavLink to="/" end className={({ isActive }) => `flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                <FiHome size={16} /> Home
              </NavLink>
              <NavLink to="/products" className={({ isActive }) => `flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                <FiGrid size={16} /> Products
              </NavLink>
              {user && (
                <NavLink to="/orders" className={({ isActive }) => `flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all ${isActive ? 'bg-primary-50 text-primary-700' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'}`}>
                  <FiList size={16} /> My Orders
                </NavLink>
              )}
            </nav>

            {/* Right side actions */}
            <div className="flex items-center gap-2">
              {/* Cart */}
              <Link to="/cart" className="relative p-2 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all">
                <FiShoppingCart size={20} />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary-600 text-white text-[10px] font-black w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>

              {/* Wishlist */}
              {user && (
                <Link to="/wishlist" className="p-2 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all">
                  <FiHeart size={20} />
                </Link>
              )}

              {user ? (
                <div className="flex items-center gap-1 ml-1">
                  <Link to="/profile" className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-gray-700 hover:bg-gray-100 transition-all">
                    <FiUser size={16} />
                    <span className="hidden sm:inline max-w-[100px] truncate">{user.name}</span>
                  </Link>
                  {/* Vendor/Admin shortcut */}
                  {user.role === 'vendor' && (
                    <Link to="/vendor/dashboard" className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-all">
                      Store
                    </Link>
                  )}
                  {user.role === 'admin' && (
                    <Link to="/admin/dashboard" className="px-3 py-1.5 rounded-xl text-xs font-bold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-all">
                      Admin
                    </Link>
                  )}
                  <button onClick={handleLogout} className="p-2 rounded-xl text-gray-500 hover:bg-red-50 hover:text-red-600 transition-all" title="Logout">
                    <FiLogOut size={18} />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 ml-1">
                  <Link to="/login" className="btn-secondary py-1.5 px-4 text-sm rounded-xl">Login</Link>
                  <Link to="/register" className="btn-primary py-1.5 px-4 text-sm rounded-xl">Register</Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Outlet />
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 py-8 text-center text-sm text-gray-500">
          <p className="font-semibold text-gray-800 mb-1">ShopEasy Marketplace</p>
          <p>Multi-vendor e-commerce platform · Built with React & Node.js</p>
        </div>
      </footer>
    </div>
  );
}

export default CustomerLayout;
