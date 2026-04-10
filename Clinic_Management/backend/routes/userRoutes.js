import express from 'express';
import {
  getDoctors,
  getReceptionists,
  createDoctor,
  createReceptionist,
  updateUserStatus,
  updateDoctor,
  updateReceptionist,
  getAllPatients,
} from '../controllers/userController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.use(authorize('admin'));

router.get('/doctors', getDoctors);
router.get('/receptionists', getReceptionists);
router.get('/patients', getAllPatients);
router.post('/doctors', createDoctor);
router.post('/receptionists', createReceptionist);
router.patch('/users/:id/status', updateUserStatus);
router.patch('/doctors/:id', updateDoctor);
router.patch('/receptionists/:id', updateReceptionist);

export default router;
