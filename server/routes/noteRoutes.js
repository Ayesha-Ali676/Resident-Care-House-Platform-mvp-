import { Router } from 'express';
import { getNotes, createNote } from '../controllers/noteController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/:residentId', getNotes);
router.post('/', authorize('admin', 'caregiver'), createNote);

export default router;
