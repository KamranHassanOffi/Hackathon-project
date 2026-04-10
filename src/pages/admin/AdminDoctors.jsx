import { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    email: '',
    password: 'Doctor@123',
    firstName: '',
    lastName: '',
    phone: '',
    specialization: 'General Physician',
    qualification: '',
    licenseNumber: '',
    experienceYears: '',
    consultationFee: '',
    bio: '',
  });

  const load = () => api.get('/users/doctors').then((res) => setDoctors(res.data)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/doctors', {
        ...form,
        experienceYears: form.experienceYears ? Number(form.experienceYears) : 0,
        consultationFee: form.consultationFee ? Number(form.consultationFee) : 0,
      });
      toast.success('Doctor added');
      setShowForm(false);
      setForm({ email: '', password: 'Doctor@123', firstName: '', lastName: '', phone: '', specialization: 'General Physician', qualification: '', licenseNumber: '', experienceYears: '', consultationFee: '', bio: '' });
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
        <h1 className="text-2xl font-bold text-slate-800">Doctors</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">
          {showForm ? 'Cancel' : 'Add Doctor'}
        </button>
      </div>
      {showForm && (
        <div className="card mb-6">
          <h2 className="font-semibold text-slate-800 mb-4">New Doctor</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="label">First name</label>
              <input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="label">Last name</label>
              <input name="lastName" value={form.lastName} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Specialization</label>
              <input name="specialization" value={form.specialization} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Qualification</label>
              <input name="qualification" value={form.qualification} onChange={handleChange} className="input-field" placeholder="e.g. MBBS, MD" />
            </div>
            <div>
              <label className="label">License number</label>
              <input name="licenseNumber" value={form.licenseNumber} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="label">Experience (years)</label>
              <input type="number" name="experienceYears" value={form.experienceYears} onChange={handleChange} className="input-field" min="0" />
            </div>
            <div>
              <label className="label">Consultation fee</label>
              <input type="number" name="consultationFee" value={form.consultationFee} onChange={handleChange} className="input-field" min="0" />
            </div>
            <div className="md:col-span-2">
              <label className="label">Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} className="input-field" rows="2" />
            </div>
            <div className="md:col-span-2">
              <button type="submit" className="btn-primary">Save Doctor</button>
            </div>
          </form>
        </div>
      )}
      <div className="card overflow-hidden">
        {loading ? (
          <p className="text-slate-500 p-4">Loading...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Name</th>
                  <th className="text-left p-3 font-medium text-slate-700">Email</th>
                  <th className="text-left p-3 font-medium text-slate-700">Specialization</th>
                  <th className="text-left p-3 font-medium text-slate-700">Fee</th>
                  <th className="text-left p-3 font-medium text-slate-700">Status</th>
                  <th className="text-left p-3 font-medium text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {doctors.map((d) => (
                  <tr key={d._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">{d.user?.firstName} {d.user?.lastName}</td>
                    <td className="p-3">{d.user?.email}</td>
                    <td className="p-3">{d.specialization}</td>
                    <td className="p-3">{d.consultationFee ?? 0}</td>
                    <td className="p-3">
                      <span className={d.user?.isActive !== false ? 'text-green-600' : 'text-red-600'}>
                        {d.user?.isActive !== false ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="p-3">
                      <button
                        onClick={() => toggleStatus(d.user._id, d.user?.isActive !== false)}
                        className="text-primary-600 hover:underline text-sm"
                      >
                        {d.user?.isActive !== false ? 'Deactivate' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {doctors.length === 0 && <p className="p-4 text-slate-500">No doctors yet. Add one above.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
