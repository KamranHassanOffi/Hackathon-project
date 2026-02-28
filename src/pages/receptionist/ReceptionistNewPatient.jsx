import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ReceptionistNewPatient() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    firstName: '', lastName: '', email: '', password: 'Patient@123', phone: '',
    dateOfBirth: '', gender: '', bloodGroup: '',
    street: '', city: '', state: '', zip: '', country: '',
    emergencyName: '', emergencyPhone: '', emergencyRelation: '',
    allergies: '', chronicConditions: '', notes: '',
    insuranceProvider: '', insurancePolicy: '', insuranceValidUntil: '',
  });

  const handleChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post('/patients', {
        firstName: form.firstName, lastName: form.lastName, email: form.email, password: form.password, phone: form.phone,
        dateOfBirth: form.dateOfBirth || undefined, gender: form.gender || undefined, bloodGroup: form.bloodGroup || undefined,
        address: { street: form.street, city: form.city, state: form.state, zip: form.zip, country: form.country },
        emergencyContact: { name: form.emergencyName, phone: form.emergencyPhone, relation: form.emergencyRelation },
        allergies: form.allergies ? form.allergies.split(',').map((s) => s.trim()).filter(Boolean) : [],
        chronicConditions: form.chronicConditions ? form.chronicConditions.split(',').map((s) => s.trim()).filter(Boolean) : [],
        notes: form.notes,
        insuranceInfo: { provider: form.insuranceProvider, policyNumber: form.insurancePolicy, validUntil: form.insuranceValidUntil || undefined },
      });
      toast.success('Patient registered');
      navigate('/receptionist/patients');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Register new patient</h1>
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Personal</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">First name</label><input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Last name</label><input name="lastName" value={form.lastName} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Email</label><input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required /></div>
            <div><label className="label">Password (default)</label><input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Phone</label><input name="phone" value={form.phone} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Date of birth</label><input type="date" name="dateOfBirth" value={form.dateOfBirth} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Gender</label><select name="gender" value={form.gender} onChange={handleChange} className="input-field"><option value="">—</option><option value="male">Male</option><option value="female">Female</option><option value="other">Other</option></select></div>
            <div><label className="label">Blood group</label><input name="bloodGroup" value={form.bloodGroup} onChange={handleChange} className="input-field" placeholder="e.g. O+" /></div>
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
          <h2 className="font-semibold text-slate-800 mb-4">Emergency contact</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div><label className="label">Name</label><input name="emergencyName" value={form.emergencyName} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Phone</label><input name="emergencyPhone" value={form.emergencyPhone} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Relation</label><input name="emergencyRelation" value={form.emergencyRelation} onChange={handleChange} className="input-field" /></div>
          </div>
        </div>
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Medical & insurance</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div><label className="label">Allergies (comma-separated)</label><input name="allergies" value={form.allergies} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Chronic conditions</label><input name="chronicConditions" value={form.chronicConditions} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Insurance provider</label><input name="insuranceProvider" value={form.insuranceProvider} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Policy number</label><input name="insurancePolicy" value={form.insurancePolicy} onChange={handleChange} className="input-field" /></div>
            <div><label className="label">Insurance valid until</label><input type="date" name="insuranceValidUntil" value={form.insuranceValidUntil} onChange={handleChange} className="input-field" /></div>
            <div className="md:col-span-2"><label className="label">Notes</label><textarea name="notes" value={form.notes} onChange={handleChange} className="input-field" rows="2" /></div>
          </div>
        </div>
        <div className="flex gap-3">
          <button type="submit" className="btn-primary">Register patient</button>
          <button type="button" onClick={() => navigate('/receptionist/patients')} className="btn-secondary">Cancel</button>
        </div>
      </form>
    </div>
  );
}
