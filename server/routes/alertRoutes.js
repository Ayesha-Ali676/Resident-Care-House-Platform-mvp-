import { Router } from 'express';
import { getAlerts, createAlert, resolveAlert, getAlertStats } from '../controllers/alertController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', getAlerts);
router.get('/stats', getAlertStats);
router.post('/', authorize('admin', 'caregiver'), createAlert);
router.patch('/:id/resolve', authorize('admin', 'caregiver'), resolveAlert);

export default router;
