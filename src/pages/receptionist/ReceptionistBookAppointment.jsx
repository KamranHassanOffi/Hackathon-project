import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../utils/api';
import toast from 'react-hot-toast';

export default function ReceptionistBookAppointment() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [slots, setSlots] = useState([]);
  const [form, setForm] = useState({
    patient: '',
    doctor: '',
    date: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    type: 'consultation',
    reason: '',
    notes: '',
  });

  useEffect(() => {
    api.get('/patients').then((res) => setPatients(res.data)).catch(() => setPatients([]));
    api.get('/users/doctors').then((res) => setDoctors(res.data)).catch(() => setDoctors([]));
  }, []);

  useEffect(() => {
    if (!form.doctor || !form.date) {
      setSlots([]);
      return;
    }
    api
      .get('/appointments/slots', { params: { doctorId: form.doctor, date: form.date } })
      .then((res) => setSlots(res.data))
      .catch(() => setSlots([]));
  }, [form.doctor, form.date]);

  const handleChange = (e) => {
    const next = { ...form, [e.target.name]: e.target.value };
    if (e.target.name === 'startTime') {
      const slot = slots.find((s) => s.start === e.target.value);
      if (slot) next.endTime = slot.end;
    }
    setForm(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.patient || !form.doctor || !form.startTime || !form.endTime) {
      toast.error('Fill patient, doctor, and time');
      return;
    }
    try {
      await api.post('/appointments', {
        patient: form.patient,
        doctor: form.doctor,
        date: form.date,
        startTime: form.startTime,
        endTime: form.endTime,
        type: form.type,
        reason: form.reason,
        notes: form.notes,
      });
      toast.success('Appointment booked');
      navigate('/receptionist/appointments');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Booking failed');
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Book appointment</h1>
      <form onSubmit={handleSubmit} className="card max-w-2xl">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="label">Patient</label>
            <select name="patient" value={form.patient} onChange={handleChange} className="input-field" required>
              <option value="">Select patient</option>
              {patients.map((p) => (
                <option key={p._id} value={p._id}>
                  {p.user?.firstName} {p.user?.lastName} ({p.user?.email})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Doctor</label>
            <select name="doctor" value={form.doctor} onChange={handleChange} className="input-field" required>
              <option value="">Select doctor</option>
              {doctors.map((d) => (
                <option key={d._id} value={d.user._id}>
                  {d.user?.firstName} {d.user?.lastName} - {d.specialization}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Date</label>
            <input type="date" name="date" value={form.date} onChange={handleChange} className="input-field" required />
          </div>
          <div>
            <label className="label">Time slot</label>
            <select name="startTime" value={form.startTime} onChange={handleChange} className="input-field" required>
              <option value="">Select slot</option>
              {slots.map((s) => (
                <option key={s.start} value={s.start}>
                  {s.start} - {s.end}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Type</label>
            <select name="type" value={form.type} onChange={handleChange} className="input-field">
              <option value="consultation">Consultation</option>
              <option value="follow-up">Follow-up</option>
              <option value="checkup">Checkup</option>
              <option value="emergency">Emergency</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="label">Reason</label>
            <input name="reason" value={form.reason} onChange={handleChange} className="input-field" />
          </div>
          <div className="md:col-span-2">
            <label className="label">Notes</label>
            <textarea name="notes" value={form.notes} onChange={handleChange} className="input-field" rows="2" />
          </div>
        </div>
        <div className="mt-4 flex gap-3">
          <button type="submit" className="btn-primary">Book</button>
          <button type="button" onClick={() => navigate('/receptionist/appointments')} className="btn-secondary">
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
}
