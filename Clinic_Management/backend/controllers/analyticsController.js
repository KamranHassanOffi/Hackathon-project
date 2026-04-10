import User from '../models/User.js';
import Doctor from '../models/Doctor.js';
import Receptionist from '../models/Receptionist.js';
import Patient from '../models/Patient.js';
import Appointment from '../models/Appointment.js';
import Prescription from '../models/Prescription.js';

export const getAnalytics = async (req, res) => {
  try {
    const { role } = req.user;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const endOfMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0, 23, 59, 59);

    if (role === 'admin') {
      const [
        totalDoctors,
        totalReceptionists,
        totalPatients,
        appointmentsToday,
        appointmentsThisMonth,
        prescriptionsThisMonth,
      ] = await Promise.all([
        User.countDocuments({ role: 'doctor', isActive: true }),
        User.countDocuments({ role: 'receptionist', isActive: true }),
        Patient.countDocuments(),
        Appointment.countDocuments({ date: { $gte: today }, status: { $ne: 'cancelled' } }),
        Appointment.countDocuments({ date: { $gte: startOfMonth, $lte: endOfMonth }, status: { $ne: 'cancelled' } }),
        Prescription.countDocuments({ createdAt: { $gte: startOfMonth, $lte: endOfMonth } }),
      ]);

      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const next = new Date(d);
        next.setDate(next.getDate() + 1);
        const count = await Appointment.countDocuments({
          date: { $gte: d, $lt: next },
          status: { $ne: 'cancelled' },
        });
        last7Days.push({ date: d.toISOString().split('T')[0], count });
      }

      return res.json({
        totalDoctors,
        totalReceptionists,
        totalPatients,
        appointmentsToday,
        appointmentsThisMonth,
        prescriptionsThisMonth,
        appointmentsByDay: last7Days,
      });
    }

    if (role === 'doctor') {
      const [
        myAppointmentsToday,
        myAppointmentsThisMonth,
        myPrescriptionsThisMonth,
      ] = await Promise.all([
        Appointment.countDocuments({ doctor: req.user.id, date: { $gte: today }, status: { $ne: 'cancelled' } }),
        Appointment.countDocuments({
          doctor: req.user.id,
          date: { $gte: startOfMonth, $lte: endOfMonth },
          status: { $ne: 'cancelled' },
        }),
        Prescription.countDocuments({
          doctor: req.user.id,
          createdAt: { $gte: startOfMonth, $lte: endOfMonth },
        }),
      ]);

      const last7Days = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date(today);
        d.setDate(d.getDate() - i);
        d.setHours(0, 0, 0, 0);
        const next = new Date(d);
        next.setDate(next.getDate() + 1);
        const count = await Appointment.countDocuments({
          doctor: req.user.id,
          date: { $gte: d, $lt: next },
          status: { $ne: 'cancelled' },
        });
        last7Days.push({ date: d.toISOString().split('T')[0], count });
      }

      return res.json({
        appointmentsToday: myAppointmentsToday,
        appointmentsThisMonth: myAppointmentsThisMonth,
        prescriptionsThisMonth: myPrescriptionsThisMonth,
        appointmentsByDay: last7Days,
      });
    }

    return res.status(403).json({ message: 'Access denied.' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
