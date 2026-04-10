import Appointment from '../models/Appointment.js';
import Patient from '../models/Patient.js';
import Doctor from '../models/Doctor.js';
import mongoose from 'mongoose';
import User from '../models/User.js';

const buildPatientDisplayName = (appointment) => {
  const user = appointment?.patient?.user;
  const first = user?.firstName || '';
  const last = user?.lastName || '';
  const full = `${first} ${last}`.trim();
  if (full) return full;
  if (user?.email) return user.email;
  const patientId = appointment?.patient?._id || appointment?.patient;
  if (patientId) return `Patient #${String(patientId).slice(-6)}`;
  return 'Patient not linked';
};

const buildDoctorDisplayName = (appointment) => {
  const doctor = appointment?.doctor;
  const first = doctor?.firstName || '';
  const last = doctor?.lastName || '';
  const full = `${first} ${last}`.trim();
  if (full) return full;
  if (doctor?.email) return doctor.email;
  const doctorId = doctor?._id || doctor;
  if (doctorId) return `Doctor #${String(doctorId).slice(-6)}`;
  return 'Doctor not linked';
};

export const getDoctorsForBooking = async (req, res) => {
  try {
    const doctorUsers = await User.find({ role: 'doctor', isActive: true })
      .select('firstName lastName email phone isActive')
      .sort({ createdAt: -1 });

    if (doctorUsers.length === 0) return res.json([]);

    const profiles = await Doctor.find({ user: { $in: doctorUsers.map((u) => u._id) } }).lean();
    const profileByUserId = new Map(profiles.map((p) => [String(p.user), p]));

    const doctors = doctorUsers
      .map((u) => {
        const profile = profileByUserId.get(String(u._id));
        const isAvailable = profile?.isAvailable !== false;
        return {
          _id: profile?._id || u._id,
          user: {
            _id: u._id,
            firstName: u.firstName,
            lastName: u.lastName,
            email: u.email,
            phone: u.phone,
            isActive: u.isActive,
          },
          specialization: profile?.specialization || 'General',
          qualification: profile?.qualification || '',
          experienceYears: profile?.experienceYears ?? 0,
          consultationFee: profile?.consultationFee ?? 0,
          isAvailable,
        };
      })
      .filter((d) => d.isAvailable);

    res.json(doctors);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAppointments = async (req, res) => {
  try {
    const { role } = req.user;
    let query = {};
    if (role === 'doctor') query.doctor = req.user.id;
    if (role === 'patient') {
      const patient = await Patient.findOne({ user: req.user.id });
      if (!patient) return res.json([]);
      query.patient = patient._id;
    }
    const { date, status, startDate, endDate } = req.query;
    if (date) {
      const d = new Date(date);
      d.setHours(0, 0, 0, 0);
      const next = new Date(d);
      next.setDate(next.getDate() + 1);
      query.date = { $gte: d, $lt: next };
    }
    if (status) query.status = status;
    if (startDate && endDate) {
      query.date = { $gte: new Date(startDate), $lte: new Date(endDate) };
    }
    const appointments = await Appointment.find(query)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate('bookedBy', 'firstName lastName')
      .sort({ date: 1, startTime: 1 });
    const withDisplayNames = appointments.map((a) => {
      const obj = a.toObject();
      obj.patientDisplayName = buildPatientDisplayName(obj);
      obj.doctorDisplayName = buildDoctorDisplayName(obj);
      return obj;
    });
    res.json(withDisplayNames);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAppointmentById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: 'Invalid appointment id.' });
    }
    const appointment = await Appointment.findById(req.params.id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName email')
      .populate('bookedBy', 'firstName lastName');
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });
    const obj = appointment.toObject();
    obj.patientDisplayName = buildPatientDisplayName(obj);
    obj.doctorDisplayName = buildDoctorDisplayName(obj);
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const createAppointment = async (req, res) => {
  try {
    const { patient, doctor, date, startTime, endTime, type, reason, notes } = req.body;
    const bookedBy = req.user.id;
    const appointment = await Appointment.create({
      patient,
      doctor,
      date: new Date(date),
      startTime,
      endTime,
      type: type || 'consultation',
      reason: reason || '',
      notes: notes || '',
      bookedBy,
    });
    const populated = await Appointment.findById(appointment._id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate('bookedBy', 'firstName lastName');
    const obj = populated.toObject();
    obj.patientDisplayName = buildPatientDisplayName(obj);
    obj.doctorDisplayName = buildDoctorDisplayName(obj);
    res.status(201).json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ message: 'Appointment not found.' });

    const { date, startTime, endTime, status, type, reason, notes } = req.body;
    if (date !== undefined) appointment.date = new Date(date);
    if (startTime !== undefined) appointment.startTime = startTime;
    if (endTime !== undefined) appointment.endTime = endTime;
    if (status !== undefined) appointment.status = status;
    if (type !== undefined) appointment.type = type;
    if (reason !== undefined) appointment.reason = reason;
    if (notes !== undefined) appointment.notes = notes;
    if (status === 'cancelled') {
      appointment.cancelledAt = new Date();
      appointment.cancellationReason = req.body.cancellationReason || '';
    }
    await appointment.save();

    const populated = await Appointment.findById(appointment._id)
      .populate({
        path: 'patient',
        populate: { path: 'user', select: 'firstName lastName email phone' },
      })
      .populate('doctor', 'firstName lastName')
      .populate('bookedBy', 'firstName lastName');
    const obj = populated.toObject();
    obj.patientDisplayName = buildPatientDisplayName(obj);
    obj.doctorDisplayName = buildDoctorDisplayName(obj);
    res.json(obj);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

export const getAvailableSlots = async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    const d = new Date(date);
    d.setHours(0, 0, 0, 0);
    const next = new Date(d);
    next.setDate(next.getDate() + 1);
    const booked = await Appointment.find({
      doctor: doctorId,
      date: { $gte: d, $lt: next },
      status: { $nin: ['cancelled'] },
    }).select('startTime endTime');
    const doctor = await Doctor.findOne({ user: doctorId });
    const duration = 15;
    const slots = [];
    const start = '09:00';
    const end = '17:00';
    let [sh, sm] = start.split(':').map(Number);
    let [eh, em] = end.split(':').map(Number);
    const startMins = sh * 60 + sm;
    const endMins = eh * 60 + em;
    for (let m = startMins; m + duration <= endMins; m += duration) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      const slotStart = `${String(h).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
      const slotEndM = m + duration;
      const slotEnd = `${String(Math.floor(slotEndM / 60)).padStart(2, '0')}:${String(slotEndM % 60).padStart(2, '0')}`;
      const isBooked = booked.some((b) => b.startTime === slotStart);
      if (!isBooked) slots.push({ start: slotStart, end: slotEnd });
    }
    res.json(slots);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
