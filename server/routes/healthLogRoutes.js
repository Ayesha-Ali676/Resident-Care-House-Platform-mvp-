import { Router } from 'express';
import { getHealthLogs, createHealthLog, getHealthTrends } from '../controllers/healthLogController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/:residentId', getHealthLogs);
router.get('/:residentId/trends', getHealthTrends);
router.post('/', authorize('admin', 'caregiver'), createHealthLog);

export default router;
