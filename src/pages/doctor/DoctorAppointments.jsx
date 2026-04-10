import { useEffect, useState } from 'react';
import api from '../../utils/api';
import { Link } from 'react-router-dom';

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterDate, setFilterDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    api.get('/appointments', { params: filterDate ? { date: filterDate } : {} })
      .then((res) => setAppointments(res.data))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, [filterDate]);

  const updateStatus = async (id, status) => {
    try {
      await api.patch(`/appointments/${id}`, { status });
      setAppointments((prev) => prev.map((a) => (a._id === id ? { ...a, status } : a)));
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
        <input
          type="date"
          value={filterDate}
          onChange={(e) => setFilterDate(e.target.value)}
          className="input-field w-auto"
        />
      </div>
      <div className="card overflow-hidden">
        {loading ? <p className="p-4 text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Time</th>
                  <th className="text-left p-3 font-medium text-slate-700">Patient</th>
                  <th className="text-left p-3 font-medium text-slate-700">Type</th>
                  <th className="text-left p-3 font-medium text-slate-700">Reason</th>
                  <th className="text-left p-3 font-medium text-slate-700">Status</th>
                  <th className="text-left p-3 font-medium text-slate-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">{a.startTime} - {a.endTime}</td>
                    <td className="p-3">
                      <Link to={`/doctor/patients?highlight=${a.patient?._id}`} className="text-primary-600 hover:underline">
                        {a.patient?.user?.firstName} {a.patient?.user?.lastName}
                      </Link>
                    </td>
                    <td className="p-3">{a.type}</td>
                    <td className="p-3">{a.reason || '-'}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-sm ${
                        a.status === 'completed' ? 'bg-green-100 text-green-800' :
                        a.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                        a.status === 'in-progress' ? 'bg-blue-100 text-blue-800' : 'bg-slate-100 text-slate-800'
                      }`}>{a.status}</span>
                    </td>
                    <td className="p-3 flex gap-2 flex-wrap">
                      {a.status === 'scheduled' && <button onClick={() => updateStatus(a._id, 'in-progress')} className="text-blue-600 hover:underline text-sm">Start</button>}
                      {a.status === 'in-progress' && (
                        <>
                          <Link to={`/doctor/prescriptions/new?appointment=${a._id}&patient=${a.patient?._id}`} className="text-green-600 hover:underline text-sm">Write Rx</Link>
                          <button onClick={() => updateStatus(a._id, 'completed')} className="text-slate-600 hover:underline text-sm">Complete</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {appointments.length === 0 && <p className="p-4 text-slate-500">No appointments for this date.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
