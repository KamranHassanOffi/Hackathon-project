import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Link } from 'react-router-dom';

export default function DoctorPrescriptions() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/prescriptions').then((res) => setList(res.data)).catch(() => setList([])).finally(() => setLoading(false));
  }, []);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Prescriptions</h1>
        <Link to="/doctor/prescriptions/new" className="btn-primary">New prescription</Link>
      </div>
      <div className="card overflow-hidden">
        {loading ? <p className="p-4 text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Date</th>
                  <th className="text-left p-3 font-medium text-slate-700">Patient</th>
                  <th className="text-left p-3 font-medium text-slate-700">Diagnosis</th>
                  <th className="text-left p-3 font-medium text-slate-700">Medicines</th>
                </tr>
              </thead>
              <tbody>
                {list.map((p) => (
                  <tr key={p._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">{new Date(p.createdAt).toLocaleDateString()}</td>
                    <td className="p-3">{p.patient?.user?.firstName} {p.patient?.user?.lastName}</td>
                    <td className="p-3">{p.diagnosis}</td>
                    <td className="p-3">{p.medicines?.length ?? 0} item(s)</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {list.length === 0 && <p className="p-4 text-slate-500">No prescriptions yet.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
