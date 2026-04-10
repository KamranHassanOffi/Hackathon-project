import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

export default function DoctorHome() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/analytics').then((res) => setData(res.data)).catch(() => setData(null)).finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading...</div>;
  if (!data) return <div className="text-slate-500">Could not load stats.</div>;

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">My Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card">
          <p className="text-slate-500 text-sm">Appointments today</p>
          <p className="text-2xl font-bold text-primary-600">{data.appointmentsToday ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Appointments this month</p>
          <p className="text-2xl font-bold text-clinic-green">{data.appointmentsThisMonth ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Prescriptions this month</p>
          <p className="text-2xl font-bold text-clinic-teal">{data.prescriptionsThisMonth ?? 0}</p>
        </div>
      </div>
      <div className="card">
        <h2 className="font-semibold text-slate-800 mb-4">My appointments (last 7 days)</h2>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data.appointmentsByDay || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="date" tick={{ fontSize: 12 }} />
              <YAxis />
              <Tooltip />
              <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
