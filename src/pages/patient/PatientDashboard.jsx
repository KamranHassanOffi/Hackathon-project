import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import PatientProfile from './PatientProfile';
import PatientAppointments from './PatientAppointments';
import PatientPrescriptions from './PatientPrescriptions';

const navItems = [
  { to: '/patient', label: 'Profile', icon: <span className="text-lg">👤</span> },
  { to: '/patient/appointments', label: 'Appointments', icon: <span className="text-lg">📅</span> },
  { to: '/patient/prescriptions', label: 'Prescriptions', icon: <span className="text-lg">💊</span> },
];

export default function PatientDashboard() {
  return (
    <DashboardLayout title="Patient" basePath="/patient" navItems={navItems}>
      <Routes>
        <Route index element={<PatientProfile />} />
        <Route path="appointments" element={<PatientAppointments />} />
        <Route path="prescriptions" element={<PatientPrescriptions />} />
      </Routes>
    </DashboardLayout>
  );
}
