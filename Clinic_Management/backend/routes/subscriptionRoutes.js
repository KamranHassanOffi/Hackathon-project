import express from 'express';
import {
  getPlans,
  getAllPlansAdmin,
  createPlan,
  updatePlan,
  deletePlan,
} from '../controllers/subscriptionController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.get('/', getPlans);
router.use(protect);
router.use(authorize('admin'));
router.get('/admin', getAllPlansAdmin);
router.post('/', createPlan);
router.patch('/:id', updatePlan);
router.delete('/:id', deletePlan);

export default router;
