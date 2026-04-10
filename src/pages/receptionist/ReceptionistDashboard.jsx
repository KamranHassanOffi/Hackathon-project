import { Routes, Route } from 'react-router-dom';
import DashboardLayout from '../../components/DashboardLayout';
import ReceptionistSchedule from './ReceptionistSchedule';
import ReceptionistAppointments from './ReceptionistAppointments';
import ReceptionistPatients from './ReceptionistPatients';
import ReceptionistNewPatient from './ReceptionistNewPatient';
import ReceptionistBookAppointment from './ReceptionistBookAppointment';
import ReceptionistEditPatient from './ReceptionistEditPatient';

const navItems = [
  { to: '/receptionist', label: 'Schedule', icon: <span className="text-lg">📅</span> },
  { to: '/receptionist/appointments', label: 'Appointments', icon: <span className="text-lg">📋</span> },
  { to: '/receptionist/patients', label: 'Patients', icon: <span className="text-lg">👥</span> },
];

export default function ReceptionistDashboard() {
  return (
    <DashboardLayout title="Receptionist" basePath="/receptionist" navItems={navItems}>
      <Routes>
        <Route index element={<ReceptionistSchedule />} />
        <Route path="appointments" element={<ReceptionistAppointments />} />
        <Route path="appointments/book" element={<ReceptionistBookAppointment />} />
        <Route path="patients" element={<ReceptionistPatients />} />
        <Route path="patients/new" element={<ReceptionistNewPatient />} />
        <Route path="patients/edit/:id" element={<ReceptionistEditPatient />} />
      </Routes>
    </DashboardLayout>
  );
}
