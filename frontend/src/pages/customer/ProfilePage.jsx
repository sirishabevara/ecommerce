import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setUser } from '../../store/slices/authSlice';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { FiUser, FiMapPin, FiKey, FiPlus, FiTrash2 } from 'react-icons/fi';

function ProfilePage() {
  const dispatch = useDispatch();
  const { user } = useSelector(s => s.auth);

  // Profile Form States
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Password States
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [updatingPassword, setUpdatingPassword] = useState(false);

  // Address States
  const [addresses, setAddresses] = useState([]);
  const [label, setLabel] = useState('Home');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [zip, setZip] = useState('');
  const [addingAddress, setAddingAddress] = useState(false);

  const fetchAddresses = async () => {
    try {
      const { data } = await api.get('/users/me/addresses');
      setAddresses(data.addresses || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      setName(user.name);
      setPhone(user.phone || '');
      fetchAddresses();
    }
  }, [user]);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const { data } = await api.put('/users/me', { name, phone });
      if (data.success) {
        dispatch(setUser(data.user));
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    if (!currentPassword || !newPassword) return toast.error('Fill in password fields');
    
    setUpdatingPassword(true);
    try {
      const { data } = await api.put('/users/me/password', { currentPassword, newPassword });
      if (data.success) {
        toast.success('Password updated successfully!');
        setCurrentPassword('');
        setNewPassword('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Password update failed');
    } finally {
      setUpdatingPassword(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!street || !city || !stateName || !zip) {
      return toast.error('Please fill all address fields');
    }

    setAddingAddress(true);
    try {
      const { data } = await api.post('/users/me/addresses', {
        label,
        street,
        city,
        state: stateName,
        zip
      });
      if (data.success) {
        setAddresses(data.addresses || []);
        toast.success('Address added successfully!');
        setStreet('');
        setCity('');
        setStateName('');
        setZip('');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to add address');
    } finally {
      setAddingAddress(false);
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const { data } = await api.delete(`/users/me/addresses/${addrId}`);
      if (data.success) {
        setAddresses(data.addresses || []);
        toast.success('Address deleted!');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete address');
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pb-12">
      {/* Profile Details Panel */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2 border-b pb-4">
          <FiUser /> Profile Information
        </h2>
        
        <form onSubmit={handleProfileUpdate} className="space-y-4">
          <div>
            <label className="label text-xs">Email Address (Read-only)</label>
            <input type="email" disabled value={user?.email || ''} className="input text-xs bg-slate-50 text-slate-400 cursor-not-allowed" />
          </div>
          <div>
            <label className="label text-xs">Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="input text-xs" />
          </div>
          <div>
            <label className="label text-xs">Phone Number</label>
            <input type="text" value={phone} onChange={(e) => setPhone(e.target.value)} className="input text-xs" />
          </div>
          <button type="submit" disabled={updatingProfile} className="btn-primary w-full py-2.5 text-xs font-bold">
            {updatingProfile ? 'Updating...' : 'Save Profile Changes'}
          </button>
        </form>
      </div>

      {/* Security Panel */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2 border-b pb-4">
          <FiKey /> Security Settings
        </h2>
        
        <form onSubmit={handlePasswordUpdate} className="space-y-4">
          <div>
            <label className="label text-xs">Current Password</label>
            <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="input text-xs" placeholder="••••••••" />
          </div>
          <div>
            <label className="label text-xs">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="input text-xs" placeholder="••••••••" />
          </div>
          <button type="submit" disabled={updatingPassword} className="btn-primary w-full py-2.5 text-xs font-bold bg-slate-800 hover:bg-slate-700">
            {updatingPassword ? 'Changing...' : 'Update Password'}
          </button>
        </form>
      </div>

      {/* Addresses Panel */}
      <div className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm space-y-6">
        <h2 className="font-bold text-slate-800 text-lg flex items-center gap-2 border-b pb-4">
          <FiMapPin /> Saved Addresses
        </h2>

        {/* Existing address list */}
        {addresses.length === 0 ? (
          <p className="text-slate-400 text-xs">No saved addresses.</p>
        ) : (
          <div className="space-y-3">
            {addresses.map(addr => (
              <div key={addr._id} className="p-3 bg-slate-50 border rounded-xl flex justify-between items-center text-xs">
                <div>
                  <span className="font-bold text-primary-700 bg-primary-50 px-2 py-0.5 rounded text-[10px] uppercase">{addr.label}</span>
                  <p className="text-slate-700 mt-1.5">{addr.street}</p>
                  <p className="text-slate-500">{addr.city}, {addr.state} - {addr.zip}</p>
                </div>
                <button onClick={() => handleDeleteAddress(addr._id)} className="text-red-500 hover:text-red-700 p-1.5 rounded-lg hover:bg-red-50 transition-all">
                  <FiTrash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add address form */}
        <form onSubmit={handleAddAddress} className="space-y-3 border-t pt-4">
          <h3 className="font-bold text-slate-805 text-xs flex items-center gap-1"><FiPlus /> Add New Address</h3>
          
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label text-[10px]">Label</label>
              <select value={label} onChange={(e) => setLabel(e.target.value)} className="w-full border border-slate-300 rounded-xl px-2.5 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-primary-500">
                <option value="Home">Home</option>
                <option value="Work">Work</option>
                <option value="Other">Other</option>
              </select>
            </div>
            <div>
              <label className="label text-[10px]">ZIP Code</label>
              <input type="text" value={zip} onChange={(e) => setZip(e.target.value)} className="input px-2.5 py-2 text-xs" placeholder="560001" />
            </div>
          </div>

          <div>
            <label className="label text-[10px]">Street Address</label>
            <input type="text" value={street} onChange={(e) => setStreet(e.target.value)} className="input px-2.5 py-2 text-xs" placeholder="12 MG Road" />
          </div>

          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="label text-[10px]">City</label>
              <input type="text" value={city} onChange={(e) => setCity(e.target.value)} className="input px-2.5 py-2 text-xs" placeholder="Bangalore" />
            </div>
            <div>
              <label className="label text-[10px]">State</label>
              <input type="text" value={stateName} onChange={(e) => setStateName(e.target.value)} className="input px-2.5 py-2 text-xs" placeholder="Karnataka" />
            </div>
          </div>

          <button type="submit" disabled={addingAddress} className="btn-secondary w-full py-2 text-xs font-bold">
            {addingAddress ? 'Adding...' : 'Add Address'}
          </button>
        </form>
      </div>
    </div>
  );
}

export default ProfilePage;
