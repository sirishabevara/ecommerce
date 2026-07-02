import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { FiCheckCircle, FiSlash } from 'react-icons/fi';
import toast from 'react-hot-toast';

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const params = {};
      if (roleFilter) params.role = roleFilter;
      const { data } = await api.get('/admin/users', { params });
      setUsers(data.users || []);
    } catch (err) {
      console.error(err);
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, [roleFilter]);

  const toggleUserStatus = async (id, currentStatus) => {
    try {
      await api.put(`/admin/users/${id}/status`, { isActive: !currentStatus });
      toast.success(currentStatus ? 'User account blocked' : 'User account unblocked');
      fetchUsers();
    } catch (err) {
      toast.error('Failed to update user status');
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
      <div className="flex flex-col sm:flex-row justify-between items-center bg-white p-4 rounded-2xl border border-slate-100 gap-4">
        <h1 className="text-xl font-black text-slate-800">User Account management</h1>
        
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-slate-205 rounded-xl px-3 py-2 text-xs font-semibold focus:outline-none"
        >
          <option value="">Filter Role: All</option>
          <option value="customer">Customers Only</option>
          <option value="vendor">Vendors Only</option>
          <option value="admin">Admins Only</option>
        </select>
      </div>

      <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
        <table className="min-w-full divide-y">
          <thead className="bg-slate-50">
            <tr>
              <th className="table-th">Name</th>
              <th className="table-th">Email</th>
              <th className="table-th">Role</th>
              <th className="table-th">Registered Date</th>
              <th className="table-th">Status</th>
              <th className="table-th text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-xs font-semibold text-slate-650">
            {users.map(u => (
              <tr key={u._id}>
                <td className="table-td text-slate-900 font-bold">{u.name}</td>
                <td className="table-td text-slate-500 font-mono">{u.email}</td>
                <td className="table-td capitalize">
                  <span className={`px-2 py-0.5 rounded text-[10px] ${u.role === 'admin' ? 'bg-indigo-50 text-indigo-705 border border-indigo-200' : u.role === 'vendor' ? 'bg-amber-50 text-amber-705 border border-amber-200' : 'bg-blue-50 text-blue-705 border border-blue-200'}`}>
                    {u.role}
                  </span>
                </td>
                <td className="table-td text-slate-400">
                  {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                </td>
                <td className="table-td">
                  <span className={`px-2 py-0.5 rounded-full text-[10px] uppercase font-black ${u.isActive !== false ? 'bg-emerald-50 text-emerald-705 border' : 'bg-red-50 text-red-705 border'}`}>
                    {u.isActive !== false ? 'Active' : 'Blocked'}
                  </span>
                </td>
                <td className="table-td text-right">
                  {u.role !== 'admin' && (
                    <button
                      onClick={() => toggleUserStatus(u._id, u.isActive !== false)}
                      className={`p-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1 ${u.isActive !== false ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'}`}
                    >
                      {u.isActive !== false ? <><FiSlash /> Block</> : <><FiCheckCircle /> Activate</>}
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AdminUsers;
