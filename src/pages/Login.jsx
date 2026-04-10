import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login, demoLogin } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await login(email, password);
      toast.success('Logged in successfully');
      const role = data.user.role;
      if (role === 'admin') navigate('/admin');
      else if (role === 'doctor') navigate('/doctor');
      else if (role === 'receptionist') navigate('/receptionist');
      else navigate('/patient');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Is the backend running? Try Demo login below.');
    }
  };

  const handleDemoLogin = (role) => {
    const data = demoLogin(role);
    if (data) {
      toast.success('Demo login – no backend needed');
      if (role === 'admin') navigate('/admin');
      else if (role === 'doctor') navigate('/doctor');
      else if (role === 'receptionist') navigate('/receptionist');
      else navigate('/patient');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-primary-900 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-white">AI Clinic</h1>
          <p className="text-primary-200 mt-1">Smart Diagnosis & Management</p>
        </div>
        <div className="card bg-white/95 backdrop-blur">
          <h2 className="text-xl font-semibold text-slate-800 mb-6">Sign in</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="input-field"
                placeholder="you@clinic.com"
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="input-field"
                placeholder="••••••••"
                required
              />
            </div>
            <button type="submit" className="btn-primary w-full py-2.5">
              Sign in
            </button>
          </form>
          <p className="mt-4 text-sm text-slate-500 text-center">
            No backend? Use demo login to explore the UI:
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button type="button" onClick={() => handleDemoLogin('admin')} className="py-2 px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium">
              Demo: Admin
            </button>
            <button type="button" onClick={() => handleDemoLogin('doctor')} className="py-2 px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium">
              Demo: Doctor
            </button>
            <button type="button" onClick={() => handleDemoLogin('receptionist')} className="py-2 px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium">
              Demo: Receptionist
            </button>
            <button type="button" onClick={() => handleDemoLogin('patient')} className="py-2 px-3 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium">
              Demo: Patient
            </button>
          </div>
        </div>
        <p className="text-center text-slate-400 text-sm mt-4">
          <Link to="/register" className="hover:text-white">Create account</Link>
        </p>
      </div>
    </div>
  );
}
