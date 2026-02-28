import { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminReceptionists() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: 'Receptionist@123',
    firstName: '',
    lastName: '',
    phone: '',
    employeeId: '',
    department: 'Reception',
  });

  const load = () => api.get('/users/receptionists').then((res) => setList(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/receptionists', form);
      toast.success('Receptionist added');
      setShowForm(false);
      setForm({ email: '', password: 'Receptionist@123', firstName: '', lastName: '', phone: '', employeeId: '', department: 'Reception' });
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const toggleStatus = async (userId, isActive) => {
    try {
      await api.patch(`/users/users/${userId}/status`, { isActive: !isActive });
      toast.success('Status updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Receptionists</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Add Receptionist'}
        </button>
      </div>
      {showForm && (
        <div className="card mb-6">
          <h2 className="font-semibold text-slate-800 mb-4">New Receptionist</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">First name</label><input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Last name</label><input name="lastName" value={form.lastName} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Email</label><input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Password</label><input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Phone</label><input name="phone" value={form.phone} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Employee ID</label><input name="employeeId" value={form.employeeId} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Department</label><input name="department" value={form.department} onChange={handleChange} className="input-field" /></div>
            <div className="md:col-span-2"><button type="submit" className="btn-primary">Save Receptionist</button></div>
          </form>
        </div>
      )}
      <div className="card overflow-hidden">
        {loading ? <p className="p-4 text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Name</th>
                  <th className="text-left p-3 font-medium text-slate-700">Email</th>
                  <th className="text-left p-3 font-medium text-slate-700">Employee ID</th>
                  <th className="text-left p-3 font-medium text-slate-700">Department</th>
                  <th className="text-left p-3 font-medium text-slate-700">Status</th>
                  <th className="text-left p-3 font-medium text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {list.map((r) => (
                  <tr key={r._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">{r.user?.firstName} {r.user?.lastName}</td>
                    <td className="p-3">{r.user?.email}</td>
                    <td className="p-3">{r.employeeId || '-'}</td>
                    <td className="p-3">{r.department}</td>
                    <td className="p-3">{r.user?.isActive !== false ? 'Active' : 'Inactive'}</td>
                    <td className="p-3">
                      <button onClick={() => toggleStatus(r.user._id, r.user?.isActive !== false)} className="text-primary-600 hover:underline text-sm">
                        {r.user?.isActive !== false ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length === 0 && <p className="p-4 text-slate-500">No receptionists yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
