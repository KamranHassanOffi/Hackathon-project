import { Routes, Route, NavLink } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import AdminAnalytics from './AdminAnalytics';
import AdminDoctors from './AdminDoctors';
import AdminReceptionists from './AdminReceptionists';
import AdminPlans from './AdminPlans';
import AdminPatients from './AdminPatients';

const navItems = [
  { to: '/admin', label: 'Analytics', icon: <span className="text-lg">📊</span> },
  { to: '/admin/doctors', label: 'Doctors', icon: <span className="text-lg">👨‍⚕️</span> },
  { to: '/admin/receptionists', label: 'Receptionists', icon: <span className="text-lg">📋</span> },
  { to: '/admin/patients', label: 'Patients', icon: <span className="text-lg">👥</span> },
  { to: '/admin/plans', label: 'Subscription Plans', icon: <span className="text-lg">💳</span> },
];

export default function AdminDashboard() {
  return (
    <DashboardLayout title="Admin" basePath="/admin" navItems={navItems}>
      <Routes>
        <Route index element={<AdminAnalytics />} />
        <Route path="doctors" element={<AdminDoctors />} />
        <Route path="receptionists" element={<AdminReceptionists />} />
        <Route path="patients" element={<AdminPatients />} />
        <Route path="plans" element={<AdminPlans />} />
      </Routes>
    </DashboardLayout>
  );
}
