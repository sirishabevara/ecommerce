import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import api from '../../api/axios';
import { FiArrowLeft, FiImage } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AddEditProduct() {
  const { id } = useParams();
  const isEdit = !!id;
  const navigate = useNavigate();

  // Form States
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [discountPrice, setDiscountPrice] = useState('');
  const [stock, setStock] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [imageInput, setImageInput] = useState('');
  const [images, setImages] = useState([]);
  const [status, setStatus] = useState('active');

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    if (isEdit) {
      const fetchProductDetail = async () => {
        setLoading(true);
        try {
          // Public details route works fine, but wait, do we have a vendor specific view or public view? Public view works.
          // Wait, let's see how search/detail route is built.
          // The public detail route is: GET /api/products/:slug. But wait! Do we have a way to find by id?
          // Let's check routes/products.js. There is router.get('/:slug').
          // Wait, is there a route for /api/vendors/me/products/:id? Or can we find by id?
          // Let's check routes/vendors.js. In routes/vendors.js there is:
          // router.put('/me/products/:id') and router.delete('/me/products/:id').
          // Wait, how does the vendor fetch details of a single product to edit it?
          // Ah! They can fetch all products and filter locally, or we can fetch via the public slug or query!
          // Wait! Let's check if the product can be retrieved by ID. Let's look at /backend/routes/admin.js or others.
          // Wait! Can we fetch a single product by id?
          // Let's write a quick check or let's look at how the seed / details are fetched.
          // Let's look at `routes/products.js`. It has `router.get('/:slug')`.
          // We can fetch via /api/products (passing status=all or vendorId) and then find it, or we can just fetch all products of the vendor and match the ID. That is 100% reliable and doesn't require any extra endpoints!
          // Let's implement that: fetch `/api/vendors/me/products` and find the matching ID. It's clean, safe, and robust!
          const { data } = await api.get('/vendors/me/products');
          const matched = data.products.find(p => p._id === id);
          if (matched) {
            setName(matched.name);
            setDescription(matched.description);
            setPrice(matched.price);
            setDiscountPrice(matched.discountPrice || '');
            setStock(matched.stock);
            setCategoryId(matched.categoryId?._id || matched.categoryId || '');
            setImages(matched.images || []);
            setStatus(matched.status);
          } else {
            toast.error('Product not found');
            navigate('/vendor/products');
          }
        } catch (err) {
          console.error(err);
          toast.error('Failed to load product details');
        } finally {
          setLoading(false);
        }
      };
      fetchProductDetail();
    }
  }, [id, isEdit]);

  const handleAddImageUrl = () => {
    if (!imageInput) return;
    setImages([...images, imageInput.trim()]);
    setImageInput('');
  };

  const handleRemoveImage = (index) => {
    setImages(images.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !description || !price || !stock || !categoryId) {
      return toast.error('Please complete all required fields');
    }

    setLoading(true);
    const payload = {
      name,
      description,
      price: Number(price),
      discountPrice: discountPrice ? Number(discountPrice) : undefined,
      stock: Number(stock),
      categoryId,
      images: images.length > 0 ? images : ['https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400&q=80'],
      status
    };

    try {
      if (isEdit) {
        await api.put(`/vendors/me/products/${id}`, payload);
        toast.success('Product updated successfully!');
      } else {
        await api.post('/vendors/me/products', payload);
        toast.success('Product created successfully!');
      }
      navigate('/vendor/products');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    } finally {
      setLoading(false);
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
    <div className="max-w-3xl mx-auto space-y-6 pb-12 animate-fade-in">
      <div className="flex items-center gap-2">
        <Link to="/vendor/products" className="text-slate-500 hover:text-slate-800 text-sm font-semibold flex items-center gap-1">
          <FiArrowLeft /> Back to Products
        </Link>
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <h1 className="text-xl font-black text-slate-800">{isEdit ? 'Edit Product' : 'Add New Product'}</h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="label text-xs">Product Name *</label>
              <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input text-xs" placeholder="Premium Leather Wallet" />
            </div>
            <div>
              <label className="label text-xs">Category *</label>
              <select value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full border border-slate-300 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="">Select Category</option>
                {categories.map(cat => (
                  <option key={cat._id} value={cat._id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label text-xs">Description *</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="input text-xs resize-none" placeholder="Describe the key features, materials, and sizing..." />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div>
              <label className="label text-xs">Original Price (₹) *</label>
              <input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="input text-xs" placeholder="999" />
            </div>
            <div>
              <label className="label text-xs">Discount Price (₹) (Optional)</label>
              <input type="number" value={discountPrice} onChange={(e) => setDiscountPrice(e.target.value)} className="input text-xs" placeholder="799" />
            </div>
            <div>
              <label className="label text-xs">Stock Inventory *</label>
              <input type="number" value={stock} onChange={(e) => setStock(e.target.value)} className="input text-xs" placeholder="50" />
            </div>
          </div>

          {/* Image URLs input */}
          <div className="space-y-3">
            <label className="label text-xs">Product Image URL(s)</label>
            <div className="flex gap-2">
              <input type="text" value={imageInput} onChange={(e) => setImageInput(e.target.value)} className="input text-xs" placeholder="https://images.unsplash.com/..." />
              <button type="button" onClick={handleAddImageUrl} className="btn-secondary py-2 text-xs font-bold shrink-0">Add URL</button>
            </div>
            
            {/* Added image previews */}
            {images.length > 0 && (
              <div className="grid grid-cols-4 gap-4 pt-2">
                {images.map((img, idx) => (
                  <div key={idx} className="relative group border rounded-xl overflow-hidden aspect-square bg-slate-50">
                    <img src={img} alt="preview" className="w-full h-full object-cover" />
                    <button type="button" onClick={() => handleRemoveImage(idx)} className="absolute top-1.5 right-1.5 bg-red-500 text-white rounded-full p-1 text-[10px] hover:bg-red-700">✕</button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Status radio */}
          <div>
            <label className="label text-xs">Visibility Status</label>
            <div className="flex gap-4">
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                <input type="radio" checked={status === 'active'} onChange={() => setStatus('active')} /> Active (Visible in Storefront)
              </label>
              <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-705">
                <input type="radio" checked={status === 'draft'} onChange={() => setStatus('draft')} /> Draft (Hidden)
              </label>
            </div>
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-sm font-black rounded-xl">
            {loading ? 'Saving Product...' : isEdit ? 'Update Product Listing' : 'Publish Product Listing'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default AddEditProduct;
