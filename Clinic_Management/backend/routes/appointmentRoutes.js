import express from 'express';
import {
  getAppointments,
  getAppointmentById,
  createAppointment,
  updateAppointment,
  getAvailableSlots,
  getDoctorsForBooking,
} from '../controllers/appointmentController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/doctors', getDoctorsForBooking);
router.get('/meta/doctors', getDoctorsForBooking);
router.get('/slots', getAvailableSlots);
router.get('/', getAppointments);
router.get('/:id', getAppointmentById);
router.post('/', authorize('admin', 'receptionist', 'doctor'), createAppointment);
router.patch('/:id', authorize('admin', 'receptionist', 'doctor'), updateAppointment);

export default router;
