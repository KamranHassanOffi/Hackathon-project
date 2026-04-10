import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import DoctorHome from './DoctorHome';
import DoctorAppointments from './DoctorAppointments';
import DoctorPatients from './DoctorPatients';
import DoctorPrescriptions from './DoctorPrescriptions';
import DoctorNewPrescription from './DoctorNewPrescription';

const navItems = [
  { to: '/doctor', label: 'Dashboard', icon: <span className="text-lg">🏠</span> },
  { to: '/doctor/appointments', label: 'Appointments', icon: <span className="text-lg">📅</span> },
  { to: '/doctor/patients', label: 'Patients', icon: <span className="text-lg">👥</span> },
  { to: '/doctor/prescriptions', label: 'Prescriptions', icon: <span className="text-lg">💊</span> },
];

export default function DoctorDashboard() {
  return (
    <DashboardLayout title="Doctor" basePath="/doctor" navItems={navItems}>
      <Routes>
        <Route index element={<DoctorHome />} />
        <Route path="appointments" element={<DoctorAppointments />} />
        <Route path="patients" element={<DoctorPatients />} />
        <Route path="prescriptions" element={<DoctorPrescriptions />} />
        <Route path="prescriptions/new" element={<DoctorNewPrescription />} />
      </Routes>
    </DashboardLayout>
  );
}
