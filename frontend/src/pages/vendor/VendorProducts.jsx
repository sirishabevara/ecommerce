import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiPlus, FiEdit, FiTrash2, FiShoppingBag } from 'react-icons/fi';
import toast from 'react-hot-toast';

function VendorProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchVendorProducts = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/vendors/me/products');
      setProducts(data.products || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchVendorProducts();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    try {
      await api.delete(`/vendors/me/products/${id}`);
      toast.success('Product deleted');
      fetchVendorProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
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
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-black text-slate-800">My Store Products</h1>
        <Link to="/vendor/products/add" className="btn-primary flex items-center gap-2 py-2 text-xs font-bold rounded-xl shadow-md">
          <FiPlus /> Add Product
        </Link>
      </div>

      {products.length === 0 ? (
        <div className="bg-white rounded-3xl p-12 text-center border border-slate-105 shadow-sm space-y-4">
          <div className="w-12 h-12 rounded-full bg-slate-50 text-slate-400 flex items-center justify-center mx-auto border">
            <FiShoppingBag size={20} />
          </div>
          <p className="text-slate-500 font-semibold text-sm">No products listed yet.</p>
          <Link to="/vendor/products/add" className="btn-secondary py-2 px-4 text-xs font-bold inline-block">
            Create First Product Listing
          </Link>
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Product</th>
                <th className="table-th">Category</th>
                <th className="table-th">Price (₹)</th>
                <th className="table-th">Stock</th>
                <th className="table-th">Status</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-xs font-semibold text-slate-650">
              {products.map(prod => (
                <tr key={prod._id}>
                  <td className="table-td flex items-center gap-3">
                    <img
                      src={prod.images?.[0] || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=50&q=80'}
                      alt={prod.name}
                      className="w-10 h-10 rounded-lg object-cover bg-slate-50 border border-slate-100"
                    />
                    <div>
                      <p className="font-bold text-slate-800">{prod.name}</p>
                      <p className="text-[10px] text-slate-405">Slug: {prod.slug}</p>
                    </div>
                  </td>
                  <td className="table-td capitalize">{prod.categoryId?.name || 'Unassigned'}</td>
                  <td className="table-td text-slate-900 font-bold">
                    {prod.discountPrice ? (
                      <div>
                        <span>₹{prod.discountPrice}</span>
                        <span className="text-[10px] text-slate-400 line-through ml-1.5">₹{prod.price}</span>
                      </div>
                    ) : (
                      <span>₹{prod.price}</span>
                    )}
                  </td>
                  <td className="table-td font-bold">{prod.stock}</td>
                  <td className="table-td">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${prod.status === 'active' ? 'bg-emerald-50 text-emerald-705 border border-emerald-200' : 'bg-amber-50 text-amber-705 border border-amber-200'}`}>
                      {prod.status}
                    </span>
                  </td>
                  <td className="table-td text-right space-x-2">
                    <Link to={`/vendor/products/edit/${prod._id}`} className="text-primary-600 hover:text-primary-800 inline-block p-1.5 hover:bg-slate-50 rounded-lg">
                      <FiEdit size={14} />
                    </Link>
                    <button onClick={() => handleDelete(prod._id)} className="text-red-500 hover:text-red-700 inline-block p-1.5 hover:bg-red-50 rounded-lg">
                      <FiTrash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default VendorProducts;
