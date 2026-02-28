import { useEffect, useState } from 'react';
import api from '../../utils/api';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const COLORS = ['#0ea5e9', '#059669', '#8b5cf6', '#f59e0b'];

export default function AdminAnalytics() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/analytics')
      .then((res) => setData(res.data))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="text-slate-500">Loading analytics...</div>;
  if (!data) return <div className="text-red-600">Failed to load analytics.</div>;

  const pieData = [
    { name: 'Doctors', value: data.totalDoctors || 0 },
    { name: 'Receptionists', value: data.totalReceptionists || 0 },
    { name: 'Patients', value: data.totalPatients || 0 },
  ].filter((d) => d.value > 0);

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Analytics & System Usage</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="card">
          <p className="text-slate-500 text-sm">Doctors</p>
          <p className="text-2xl font-bold text-primary-600">{data.totalDoctors ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Receptionists</p>
          <p className="text-2xl font-bold text-clinic-green">{data.totalReceptionists ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Patients</p>
          <p className="text-2xl font-bold text-slate-800">{data.totalPatients ?? 0}</p>
        </div>
        <div className="card">
          <p className="text-slate-500 text-sm">Appointments today</p>
          <p className="text-2xl font-bold text-clinic-teal">{data.appointmentsToday ?? 0}</p>
        </div>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Appointments (Last 7 days)</h2>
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
        <div className="card">
          <h2 className="font-semibold text-slate-800 mb-4">Users by role</h2>
          <div className="h-64 flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={80}
                    paddingAngle={2}
                    dataKey="value"
                    label={({ name, value }) => `${name}: ${value}`}
                  >
                    {pieData.map((_, i) => (
                      <Cell key={i} fill={COLORS[i % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-slate-400">No data yet</p>
            )}
          </div>
        </div>
      </div>
      <div className="card mt-6">
        <p className="text-slate-600">Appointments this month: <strong>{data.appointmentsThisMonth ?? 0}</strong></p>
        <p className="text-slate-600 mt-1">Prescriptions this month: <strong>{data.prescriptionsThisMonth ?? 0}</strong></p>
      </div>
    </div>
  );
}
