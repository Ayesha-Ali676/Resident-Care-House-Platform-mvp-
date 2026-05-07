import { Router } from 'express';
import { getOverview, getWellnessInsights, getFacilityTrends } from '../controllers/analyticsController.js';
import { authenticate } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/overview', getOverview);
router.get('/wellness/:residentId', getWellnessInsights);
router.get('/trends', getFacilityTrends);

export default router;
