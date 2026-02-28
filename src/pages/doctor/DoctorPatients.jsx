import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { useSearchParams } from 'react-router-dom';

export default function DoctorPatients() {
  const [patients, setPatients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchParams] = useSearchParams();
  const highlightId = searchParams.get('highlight');

  useEffect(() => {
    api.get('/patients').then((res) => setPatients(res.data)).catch(() => setPatients([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Patients</h1>
      <div className="card overflow-hidden">
        {loading ? <p className="p-4 text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Name</th>
                  <th className="text-left p-3 font-medium text-slate-700">Email</th>
                  <th className="text-left p-3 font-medium text-slate-700">Phone</th>
                  <th className="text-left p-3 font-medium text-slate-700">Blood group</th>
                  <th className="text-left p-3 font-medium text-slate-700">Allergies</th>
                  <th className="text-left p-3 font-medium text-slate-700">Action</th>
                </tr>
              </thead>
              <tbody>
                {patients.map((p) => (
                  <tr
                    key={p._id}
                    className={`border-b border-slate-100 hover:bg-slate-50 ${highlightId === p._id ? 'bg-primary-50' : ''}`}
                  >
                    <td className="p-3">{p.user?.firstName} {p.user?.lastName}</td>
                    <td className="p-3">{p.user?.email}</td>
                    <td className="p-3">{p.user?.phone || '-'}</td>
                    <td className="p-3">{p.bloodGroup || '-'}</td>
                    <td className="p-3">{Array.isArray(p.allergies) ? p.allergies.join(', ') || '-' : '-'}</td>
                    <td className="p-3">
                      <a href={`/doctor/prescriptions/new?patient=${p._id}`} className="text-primary-600 hover:underline text-sm">New prescription</a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {patients.length === 0 && <p className="p-4 text-slate-500">No patients.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
