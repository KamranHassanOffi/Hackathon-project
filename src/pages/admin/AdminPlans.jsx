import { useEffect, useState } from 'react';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function AdminPlans() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: 'Basic',
    description: '',
    price: 0,
    billingCycle: 'monthly',
    features: '',
    maxDoctors: 1,
    maxReceptionists: 1,
    maxPatients: 100,
  });

  const load = () => api.get('/subscriptions/admin').then((res) => setPlans(res.data)).catch(() => setPlans([])).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/subscriptions', {
        ...form,
        price: Number(form.price),
        maxDoctors: Number(form.maxDoctors),
        maxReceptionists: Number(form.maxReceptionists),
        maxPatients: Number(form.maxPatients),
        features: form.features ? form.features.split(',').map((s) => s.trim()).filter(Boolean) : [],
      });
      toast.success('Plan created');
      setShowForm(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  const toggleActive = async (id, isActive) => {
    try {
      if (isActive) await api.delete(`/subscriptions/${id}`);
      else await api.patch(`/subscriptions/${id}`, { isActive: true });
      toast.success('Plan updated');
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Subscription Plans</h1>
        <button onClick={() => setShowForm(!showForm)} className="btn-primary">{showForm ? 'Cancel' : 'Add Plan'}</button>
      </div>
      {showForm && (
        <div className="card mb-6">
          <h2 className="font-semibold text-slate-800 mb-4">New Plan</h2>
          <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">Name</label><input name="name" value={form.name} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Billing cycle</label><select name="billingCycle" value={form.billingCycle} onChange={handleChange} className="input-field"><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option></select></div>
            <div><label className="label">Price</label><input type="number" name="price" value={form.price} onChange={handleChange} className="input-field" min="0" /></div>
            <div><label className="label">Max doctors</label><input type="number" name="maxDoctors" value={form.maxDoctors} onChange={handleChange} className="input-field" min="0" /></div>
            <div><label className="label">Max receptionists</label><input type="number" name="maxReceptionists" value={form.maxReceptionists} onChange={handleChange} className="input-field" min="0" /></div>
            <div><label className="label">Max patients</label><input type="number" name="maxPatients" value={form.maxPatients} onChange={handleChange} className="input-field" min="0" /></div>
            <div className="md:col-span-2"><label className="label">Description</label><input name="description" value={form.description} onChange={handleChange} className="input-field" /></div>
            <div className="md:col-span-2"><label className="label">Features (comma-separated)</label><input name="features" value={form.features} onChange={handleChange} className="input-field" placeholder="Feature 1, Feature 2" /></div>
            <div className="md:col-span-2"><button type="submit" className="btn-primary">Save Plan</button></div>
          </form>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? <p className="text-slate-500">Loading...</p> : plans.map((p) => (
          <div key={p._id} className="card border-2 border-slate-200">
            <div className="flex justify-between items-start">
              <h3 className="font-semibold text-slate-800">{p.name}</h3>
              <span className={p.isActive ? 'text-green-600 text-sm' : 'text-slate-400 text-sm'}>{p.isActive ? 'Active' : 'Inactive'}</span>
            </div>
            <p className="text-2xl font-bold text-primary-600 mt-2">${p.price}<span className="text-sm font-normal text-slate-500">/{p.billingCycle}</span></p>
            <p className="text-slate-600 text-sm mt-2">{p.description}</p>
            <ul className="mt-2 text-sm text-slate-600 space-y-1">
              <li>Doctors: {p.maxDoctors}</li>
              <li>Receptionists: {p.maxReceptionists}</li>
              <li>Patients: {p.maxPatients}</li>
            </ul>
            {p.features?.length > 0 && <ul className="mt-2 text-sm text-slate-500 list-disc list-inside">{p.features.map((f, i) => <li key={i}>{f}</li>)}</ul>}
            <button onClick={() => toggleActive(p._id, p.isActive)} className="mt-4 text-primary-600 hover:underline text-sm">{p.isActive ? 'Deactivate' : 'Activate'}</button>
          </div>
        ))}
        {!loading && plans.length === 0 && <p className="text-slate-500">No plans. Add one above.</p>}
      </div>
    </div>
  );
}
