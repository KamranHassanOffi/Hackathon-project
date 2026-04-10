import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Register() {
  const [role, setRole] = useState('patient');
  const [form, setForm] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    phone: '',
  });
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await register({ ...form, role });
      toast.success('Account created');
      const r = data.user.role;
      if (r === 'admin') navigate('/admin');
      else if (r === 'doctor') navigate('/doctor');
      else if (r === 'receptionist') navigate('/receptionist');
      else navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">AI Clinic</h1>
          <p className="text-primary-200 mt-1">Create account</p>
        </div>
        <div className="card bg-white/95 backdrop-blur">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="input-field"
              >
                <option value="patient">Patient</option>
                <option value="doctor">Doctor</option>
                <option value="receptionist">Receptionist</option>
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="label">First name</label>
                <input name="firstName" value={form.firstName} onChange={handleChange} className="input-field" required />
              </div>
              <div>
                <label className="label">Last name</label>
                <input name="lastName" value={form.lastName} onChange={handleChange} className="input-field" required />
              </div>
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" name="email" value={form.email} onChange={handleChange} className="input-field" required />
            </div>
            <div>
              <label className="label">Password</label>
              <input type="password" name="password" value={form.password} onChange={handleChange} className="input-field" minLength={6} required />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5">Create account</button>
          </form>
        </div>
        <p className="text-center text-slate-400 text-sm mt-4">
          <Link to="/login" className="hover:text-white">Already have an account? Sign in</Link>
        </p>
      </div>
    </div>
  );
}
