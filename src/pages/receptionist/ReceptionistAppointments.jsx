import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function ReceptionistAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    const params = {};
    if (filter === 'today') params.date = new Date().toISOString().split('T')[0];
    api.get('/appointments', { params }).then((res) => setAppointments(res.data)).catch(() => setAppointments([])).finally(() => setLoading(false));
  }, [filter]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}`, { status });
      setAppointments((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
      toast.success('Updated');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed');
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
        <div className="flex gap-2">
          <select value={filter} onChange={(e) => setFilter(e.target.value)} className="input-field w-auto">
            <option value="">All</option>
            <option value="today">Today</option>
          </select>
          <Link to="/receptionist/appointments/book" className="btn-primary">Book appointment</Link>
        </div>
      </div>
      <div className="card overflow-hidden">
        {loading ? <p className="p-4 text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Date</th>
                  <th className="text-left p-3 font-medium text-slate-700">Time</th>
                  <th className="text-left p-3 font-medium text-slate-700">Patient</th>
                  <th className="text-left p-3 font-medium text-slate-700">Doctor</th>
                  <th className="text-left p-3 font-medium text-slate-700">Status</th>
                  <th className="text-left p-3 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">{new Date(a.date).toLocaleDateString()}</td>
                    <td className="p-3">{a.startTime} - {a.endTime}</td>
                    <td className="p-3">{a.patient?.user?.firstName} {a.patient?.user?.lastName}</td>
                    <td className="p-3">{a.doctor?.firstName} {a.doctor?.lastName}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-sm ${a.status === 'completed' ? 'bg-green-100 text-green-800' : a.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'}`}>{a.status}</span>
                    </td>
                    <td className="p-3">
                      {a.status === 'scheduled' && <button onClick={() => updateStatus(a._id, 'confirmed')} className="text-primary-600 hover:underline text-sm mr-2">Confirm</button>}
                      {!['cancelled', 'completed'].includes(a.status) && <button onClick={() => updateStatus(a._id, 'cancelled')} className="text-red-600 hover:underline text-sm">Cancel</button>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {appointments.length === 0 && <p className="p-4 text-slate-500">No appointments.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
