import express from 'express';
import {
  getPrescriptions,
  getPrescriptionById,
  createPrescription,
  updatePrescription,
} from '../controllers/prescriptionController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);

router.get('/', getPrescriptions);
router.get('/:id', getPrescriptionById);
router.post('/', authorize('doctor'), createPrescription);
router.patch('/:id', authorize('doctor'), updatePrescription);

export default router;
