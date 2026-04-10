import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';

export default function PatientProfile() {
  const { user } = useAuth();
  const [patient, setPatient] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/auth/me').then((res) => {
      if (res.data.patient) setPatient(res.data.patient);
    }).catch(() => setPatient(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading...</div>;

  const u = patient?.user || user;
  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My profile</h1>
      <div className="card max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div><p className="text-slate-500 text-sm">Name</p><p className="font-medium">{u?.firstName} {u?.lastName}</p></div>
          <div><p className="text-slate-500 text-sm">Email</p><p className="font-medium">{u?.email}</p></div>
          <div><p className="text-slate-500 text-sm">Phone</p><p className="font-medium">{u?.phone || '—'}</p></div>
          <div><p className="text-slate-500 text-sm">Date of birth</p><p className="font-medium">{patient?.dateOfBirth ? new Date(patient.dateOfBirth).toLocaleDateString() : '—'}</p></div>
          <div><p className="text-slate-500 text-sm">Gender</p><p className="font-medium">{patient?.gender || '—'}</p></div>
          <div><p className="text-slate-500 text-sm">Blood group</p><p className="font-medium">{patient?.bloodGroup || '—'}</p></div>
          {patient?.address && (patient.address.street || patient.address.city) && (
            <div className="md:col-span-2">
              <p className="text-slate-500 text-sm">Address</p>
              <p className="font-medium">{[patient.address.street, patient.address.city, patient.address.state, patient.address.zip, patient.address.country].filter(Boolean).join(', ') || '—'}</p>
            </div>
          )}
          {patient?.emergencyContact && (patient.emergencyContact.name || patient.emergencyContact.phone) && (
            <div className="md:col-span-2">
              <p className="text-slate-500 text-sm">Emergency contact</p>
              <p className="font-medium">{patient.emergencyContact.name} {patient.emergencyContact.relation && `(${patient.emergencyContact.relation})`} — {patient.emergencyContact.phone}</p>
            </div>
          )}
          {Array.isArray(patient?.allergies) && patient.allergies.length > 0 && (
            <div className="md:col-span-2"><p className="text-slate-500 text-sm">Allergies</p><p className="font-medium">{patient.allergies.join(', ')}</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
