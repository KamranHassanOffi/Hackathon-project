import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ReceptionistEditPatient() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/users/doctors').then((res) => setDoctors(res.data)).catch(() => setDoctors([]));
    api.get(`/patients/${id}`).then((res) => {
      const p = res.data;
      setForm({
        firstName: p.user?.firstName || '', lastName: p.user?.lastName || '', phone: p.user?.phone || '',
        dateOfBirth: p.dateOfBirth ? new Date(p.dateOfBirth).toISOString().split('T')[0] : '', gender: p.gender || '', bloodGroup: p.bloodGroup || '',
        street: p.address?.street || '', city: p.address?.city || '', state: p.address?.state || '', zip: p.address?.zip || '', country: p.address?.country || '',
        emergencyName: p.emergencyContact?.name || '', emergencyPhone: p.emergencyContact?.phone || '', emergencyRelation: p.emergencyContact?.relation || '',
        allergies: Array.isArray(p.allergies) ? p.allergies.join(', ') : '', chronicConditions: Array.isArray(p.chronicConditions) ? p.chronicConditions.join(', ') : '', notes: p.notes || '',
        insuranceProvider: p.insuranceInfo?.provider || '', insurancePolicy: p.insuranceInfo?.policyNumber || '', insuranceValidUntil: p.insuranceInfo?.validUntil ? new Date(p.insuranceInfo.validUntil).toISOString().split('T')[0] : '',
        assignedDoctor: p.assignedDoctor?._id || '',
      });
    }).catch(() => setForm(null)).finally(() => setLoading(false));
  }, [id]);

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.patch(`/patients/${id}`, {
        firstName: form.firstName, lastName: form.lastName, phone: form.phone,
        dateOfBirth: form.dateOfBirth || undefined, gender: form.gender || undefined, bloodGroup: form.bloodGroup,
        address: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country },
        emergencyContact: { name: form.emergencyName, phone: form.emergencyPhone, relation: form.emergencyRelation },
        allergies: form.allergies ? form.allergies.split(',').map((s) => s.trim()).filter(Boolean) : [],
        chronicConditions: form.chronicConditions ? form.chronicConditions.split(',').map((s) => s.trim()).filter(Boolean) : [],
        notes: form.notes,
        insuranceInfo: { provider: form.insuranceProvider, policyNumber: form.insurancePolicy, validUntil: form.insuranceValidUntil || undefined },
        assignedDoctor: form.assignedDoctor || undefined,
      });
      toast.success('Patient updated');
      navigate('/receptionist/patients');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Update failed');
    }
  };

  if (loading || !form) return <div className="text-slate-500">Loading...</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Update patient</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">First name</label><input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Last name</label><input name="lastName" value={form.lastName} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Phone</label><input name="phone" value={form.phone} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Date of birth</label><input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Gender</label><select name="gender" value={form.gender} onChange={handleChange} className="input-field"><option value="">—</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
            <div><label className="label">Blood group</label><input name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field" /></div>
            <div className="md:col-span-2"><label className="label">Assigned doctor</label><select name="assignedDoctor" value={form.assignedDoctor} onChange={handleChange} className="input-field"><option value="">None</option>{doctors.map((d) => <option key={d._id} value={d.user._id}>{d.user?.firstName} {d.user?.lastName}</option>)}</select></div>
          </div>
        </div>
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Address</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2"><label className="label">Street</label><input name="street" value={form.street} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">City</label><input name="city" value={form.city} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">State</label><input name="state" value={form.state} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">ZIP</label><input name="zip" value={form.zip} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Country</label><input name="country" value={form.country} onChange={handleChange} className="input-field" /></div>
          </div>
        </div>
        <div className="card">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">Emergency name</label><input name="emergencyName" value={form.emergencyName} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Emergency phone</label><input name="emergencyPhone" value={form.emergencyPhone} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Allergies</label><input name="allergies" value={form.allergies} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Chronic conditions</label><input name="chronicConditions" value={form.chronicConditions} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Insurance provider</label><input name="insuranceProvider" value={form.insuranceProvider} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Policy number</label><input name="insurancePolicy" value={form.insurancePolicy} onChange={handleChange} className="input-field" /></div>
            <div className="md:col-span-2"><label className="label">Notes</label><textarea name="notes" value={form.notes} onChange={handleChange} className="input-field" rows="2" /></div>
          </div>
        </div>
        <div className="flex gap-3"><button type="submit" className="btn-primary">Save</button><button type="button" onClick={() => navigate('/receptionist/patients')} className="btn-secondary">Cancel</button></div>
      </form>
    </div>
  );
}
