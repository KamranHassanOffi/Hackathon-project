import { useEffect, useState } from 'react';
import api from '../../utils/api';

export default function ReceptionistSchedule() {
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/appointments', { params: { date } })
      .then((res) => setAppointments(res.data))
      .catch(() => setAppointments([]))
      .finally(() => setLoading(false));
  }, [date]);

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-slate-800">Daily schedule</h1>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field w-auto" />
      </div>
      <div className="card overflow-hidden">
        {loading ? <p className="p-4 text-slate-500">Loading...</p> : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-100 border-b border-slate-200">
                <tr>
                  <th className="text-left p-3 font-medium text-slate-700">Time</th>
                  <th className="text-left p-3 font-medium text-slate-700">Patient</th>
                  <th className="text-left p-3 font-medium text-slate-700">Doctor</th>
                  <th className="text-left p-3 font-medium text-slate-700">Type</th>
                  <th className="text-left p-3 font-medium text-slate-700">Status</th>
                </tr>
              </thead>
              <tbody>
                {appointments.map((a) => (
                  <tr key={a._id} className="border-b border-slate-100 hover:bg-slate-50">
                    <td className="p-3">{a.startTime} - {a.endTime}</td>
                    <td className="p-3">{a.patient?.user?.firstName} {a.patient?.user?.lastName}</td>
                    <td className="p-3">{a.doctor?.firstName} {a.doctor?.lastName}</td>
                    <td className="p-3">{a.type}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded text-sm ${a.status === 'completed' ? 'bg-green-100 text-green-800' : a.status === 'cancelled' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'}`}>{a.status}</span>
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
