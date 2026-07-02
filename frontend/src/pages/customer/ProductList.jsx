import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiSearch, FiSliders, FiShoppingCart } from 'react-icons/fi';

function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);

  // Filter States
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');
  const [sort, setSort] = useState(searchParams.get('sort') || '');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await api.get('/categories');
        setCategories(data.categories || []);
      } catch (err) {
        console.error(err);
      }
    };
    fetchCategories();
  }, []);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (category) params.category = category;
      if (sort) params.sort = sort;
      if (minPrice) params.minPrice = minPrice;
      if (maxPrice) params.maxPrice = maxPrice;

      const { data } = await api.get('/products', { params });
      setProducts(data.products || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
    // sync search params in URL
    const nextParams = {};
    if (search) nextParams.search = search;
    if (category) nextParams.category = category;
    if (sort) nextParams.sort = sort;
    if (minPrice) nextParams.minPrice = minPrice;
    if (maxPrice) nextParams.maxPrice = maxPrice;
    setSearchParams(nextParams);
  }, [category, sort, minPrice, maxPrice]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProducts();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 pb-12">
      {/* Sidebar Filters */}
      <aside className="bg-white p-6 rounded-2xl border border-slate-100 h-fit space-y-6">
        <div className="flex justify-between items-center pb-4 border-b">
          <h2 className="font-bold text-slate-800 flex items-center gap-2"><FiSliders /> Filters</h2>
          <button
            onClick={() => {
              setSearch('');
              setCategory('');
              setSort('');
              setMinPrice('');
              setMaxPrice('');
              setSearchParams({});
            }}
            className="text-xs text-primary-600 font-semibold hover:underline"
          >
            Clear All
          </button>
        </div>

        {/* Categories */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Categories</label>
          <div className="flex flex-col gap-2">
            <button
              onClick={() => setCategory('')}
              className={`text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all ${!category ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'}`}
            >
              All Categories
            </button>
            {categories.map(cat => (
              <button
                key={cat._id}
                onClick={() => setCategory(cat._id)}
                className={`text-left px-3 py-2 rounded-xl text-sm font-semibold transition-all capitalize ${category === cat._id ? 'bg-primary-50 text-primary-700' : 'text-slate-600 hover:bg-slate-50'}`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>

        {/* Price Range */}
        <div className="space-y-2">
          <label className="block text-xs font-bold text-slate-400 uppercase tracking-widest">Price Range</label>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              placeholder="Min"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className="input px-2.5 py-2 text-xs"
            />
            <input
              type="number"
              placeholder="Max"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className="input px-2.5 py-2 text-xs"
            />
          </div>
          <button onClick={fetchProducts} className="btn-secondary w-full py-1.5 text-xs font-bold rounded-lg mt-2">Apply Price</button>
        </div>
      </aside>

      {/* Main Section */}
      <main className="lg:col-span-3 space-y-6">
        {/* Top Control Bar */}
        <div className="flex flex-col sm:flex-row gap-4 justify-between items-center bg-white p-4 rounded-2xl border border-slate-100">
          <form onSubmit={handleSearchSubmit} className="relative w-full sm:max-w-xs">
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="input py-2 pl-9 pr-4 text-xs"
            />
            <FiSearch className="absolute left-3.5 top-3 text-slate-400" size={14} />
          </form>
          
          <div className="flex items-center gap-4 w-full sm:w-auto justify-end">
            <span className="text-xs text-slate-400 font-medium">{total} products found</span>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-slate-200 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">Sort By: Default</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="rating">Top Rated</option>
              <option value="popular">Best Sellers</option>
            </select>
          </div>
        </div>

        {/* Loading Spinner */}
        {loading ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary-600" />
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <p className="text-slate-500 font-semibold mb-4">No products found matching the criteria.</p>
            <button
              onClick={() => {
                setSearch('');
                setCategory('');
                setSort('');
                setMinPrice('');
                setMaxPrice('');
                setSearchParams({});
              }}
              className="btn-primary"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-2 md:grid-cols-3 gap-6">
            {products.map(prod => (
              <Link key={prod._id} to={`/products/${prod.slug}`} className="card hover:shadow-lg transition-all group flex flex-col h-full bg-white border border-slate-100 rounded-2xl overflow-hidden">
                <div className="aspect-square bg-slate-50 relative overflow-hidden">
                  <img src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80'} alt={prod.name} className="w-full h-full object-cover group-hover:scale-105 transition-all duration-300" />
                  {prod.discountPrice && (
                    <span className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2 py-0.5 rounded-full">SALE</span>
                  )}
                </div>
                <div className="p-4 flex flex-col flex-1 justify-between space-y-2">
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">{prod.vendorId?.storeName || 'Store'}</span>
                    <h3 className="font-semibold text-slate-800 text-sm group-hover:text-primary-600 transition-colors line-clamp-1">{prod.name}</h3>
                  </div>
                  <div className="flex items-baseline gap-2">
                    <span className="text-base font-bold text-slate-900">₹{prod.discountPrice || prod.price}</span>
                    {prod.discountPrice && <span className="text-xs text-slate-400 line-through">₹{prod.price}</span>}
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}

export default ProductList;
