import express from 'express';
import {
  getPatients,
  getPatientById,
  createPatient,
  updatePatient,
} from '../controllers/patientController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getPatients);
router.get('/:id', getPatientById);

router.post('/', authorize('admin', 'receptionist'), createPatient);
router.patch('/:id', authorize('admin', 'receptionist', 'doctor'), updatePatient);

export default router;
