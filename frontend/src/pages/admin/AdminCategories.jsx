import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiPlus, FiTrash2, FiEdit } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [sortOrder, setSortOrder] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);

  const fetchCategories = async () => {
    try {
      const { data } = await api.get('/categories');
      setCategories(data.categories || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleEditClick = (cat) => {
    setEditingId(cat._id);
    setName(cat.name);
    setDescription(cat.description || '');
    setImageUrl(cat.imageUrl || '');
    setSortOrder(cat.sortOrder || '');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setName('');
    setDescription('');
    setImageUrl('');
    setSortOrder('');
  };

  const handleCreateOrUpdate = async (e) => {
    e.preventDefault();
    if (!name) return toast.error('Category name is required');

    setSubmitting(true);
    const payload = {
      name,
      description,
      imageUrl: imageUrl || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80',
      sortOrder: sortOrder ? Number(sortOrder) : 0
    };

    try {
      if (editingId) {
        await api.put(`/admin/categories/${editingId}`, payload);
        toast.success('Category updated successfully!');
      } else {
        await api.post('/admin/categories', payload);
        toast.success('Category created successfully!');
      }
      handleCancelEdit();
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category? This might affect existing products.')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      toast.success('Category deleted');
      fetchCategories();
    } catch (err) {
      toast.error('Failed to delete category');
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
      {/* Create / Edit Form */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm h-fit space-y-4">
        <h3 className="font-bold text-slate-805 text-sm flex items-center gap-1.5 border-b pb-3">
          {editingId ? 'Edit Category' : 'Create New Category'}
        </h3>
        <form onSubmit={handleCreateOrUpdate} className="space-y-4">
          <div>
            <label className="label text-xs">Category Name *</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input text-xs" placeholder="Electronics" />
          </div>
          <div>
            <label className="label text-xs">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="input text-xs resize-none" placeholder="Laptops, smartphones and smart gadgets..." />
          </div>
          <div>
            <label className="label text-xs">Image URL (Optional)</label>
            <input type="text" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} className="input text-xs" placeholder="https://..." />
          </div>
          <div>
            <label className="label text-xs">Sort Order</label>
            <input type="number" value={sortOrder} onChange={(e) => setSortOrder(e.target.value)} className="input text-xs" placeholder="0" />
          </div>
          <div className="flex gap-2 pt-2">
            {editingId && (
              <button type="button" onClick={handleCancelEdit} className="btn-secondary py-2 text-xs w-1/3">
                Cancel
              </button>
            )}
            <button type="submit" disabled={submitting} className="btn-primary py-2 text-xs flex-1">
              {submitting ? 'Saving...' : editingId ? 'Update' : 'Create Category'}
            </button>
          </div>
        </form>
      </div>

      {/* Categories list */}
      <div className="lg:col-span-2 space-y-6">
        <h2 className="text-xl font-black text-slate-800 flex items-center gap-2">Category Catalogue</h2>

        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <table className="min-w-full divide-y">
            <thead className="bg-slate-50">
              <tr>
                <th className="table-th">Image</th>
                <th className="table-th">Category Name</th>
                <th className="table-th">Description</th>
                <th className="table-th">Sort Order</th>
                <th className="table-th text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y text-xs font-semibold text-slate-655">
              {categories.map(cat => (
                <tr key={cat._id}>
                  <td className="table-td">
                    <img src={cat.imageUrl || 'https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=50&q=80'} alt="cat-img" className="w-8 h-8 rounded-lg object-cover bg-slate-50 border" />
                  </td>
                  <td className="table-td font-bold text-slate-800 capitalize">{cat.name}</td>
                  <td className="table-td text-slate-500 line-clamp-1 max-w-[200px]">{cat.description || 'No description'}</td>
                  <td className="table-td">{cat.sortOrder || 0}</td>
                  <td className="table-td text-right space-x-2">
                    <button onClick={() => handleEditClick(cat)} className="text-primary-600 hover:text-primary-800 p-1.5 hover:bg-slate-50 rounded-lg">
                      <FiEdit size={14} />
                    </button>
                    <button onClick={() => handleDelete(cat._id)} className="text-red-500 hover:text-red-705 p-1.5 hover:bg-red-50 rounded-lg">
                      <FiTrash2 size={14} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AdminCategories;
