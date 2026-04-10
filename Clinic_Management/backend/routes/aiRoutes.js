import express from 'express';
import { getAIDiagnosisSuggestion, getPrescriptionExplanation, getAIStatus } from '../controllers/aiController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();
router.use(protect);
router.get('/status', getAIStatus);
router.post('/diagnosis', authorize('doctor'), getAIDiagnosisSuggestion);
router.post('/prescription-explanation', getPrescriptionExplanation);

export default router;
