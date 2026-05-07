import { Router } from 'express';
import { getResidents, getResidentById, createResident, updateResident, deleteResident } from '../controllers/residentController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = Router();

router.use(authenticate);
router.get('/', getResidents);
router.get('/:id', getResidentById);
router.post('/', authorize('admin', 'caregiver'), createResident);
router.put('/:id', authorize('admin', 'caregiver'), updateResident);
router.delete('/:id', authorize('admin'), deleteResident);

export default router;
