import { createContext, useContext, useState, useEffect } from 'react';
import api from '../utils/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      setLoading(false);
      return;
    }
    if (token.startsWith('demo-token-')) {
      const role = token.replace('demo-token-', '');
      const demoUsers = {
        admin: { _id: 'demo-admin', email: 'admin@clinic.com', firstName: 'Admin', lastName: 'User', role: 'admin' },
        doctor: { _id: 'demo-doctor', email: 'doctor@clinic.com', firstName: 'Demo', lastName: 'Doctor', role: 'doctor' },
        receptionist: { _id: 'demo-receptionist', email: 'receptionist@clinic.com', firstName: 'Demo', lastName: 'Receptionist', role: 'receptionist' },
        patient: { _id: 'demo-patient', email: 'patient@clinic.com', firstName: 'Demo', lastName: 'Patient', role: 'patient' },
      };
      setUser(demoUsers[role] || null);
      setLoading(false);
      return;
    }
    api
      .get('/auth/me')
      .then((res) => {
        setUser(res.data.user);
        if (res.data.patient) setUser((u) => ({ ...u, patientProfile: res.data.patient }));
        if (res.data.doctor) setUser((u) => ({ ...u, doctorProfile: res.data.doctor }));
        if (res.data.receptionist) setUser((u) => ({ ...u, receptionistProfile: res.data.receptionist }));
      })
      .catch(() => {
        localStorage.removeItem('token');
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const { data } = await api.post('/auth/login', { email, password });
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data;
  };

  const demoLogin = (role) => {
    const demoUsers = {
      admin: { _id: 'demo-admin', email: 'admin@clinic.com', firstName: 'Admin', lastName: 'User', role: 'admin' },
      doctor: { _id: 'demo-doctor', email: 'doctor@clinic.com', firstName: 'Demo', lastName: 'Doctor', role: 'doctor' },
      receptionist: { _id: 'demo-receptionist', email: 'receptionist@clinic.com', firstName: 'Demo', lastName: 'Receptionist', role: 'receptionist' },
      patient: { _id: 'demo-patient', email: 'patient@clinic.com', firstName: 'Demo', lastName: 'Patient', role: 'patient' },
    };
    const user = demoUsers[role];
    if (!user) return;
    localStorage.setItem('token', 'demo-token-' + role);
    setUser(user);
    return { user };
  };

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    localStorage.setItem('token', data.token);
    setUser(data.user);
    return data;
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, demoLogin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
