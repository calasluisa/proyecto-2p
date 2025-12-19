import { Router } from 'express';
import { authenticate, authorize } from '../middleware/auth.js';
import { listUniversidades, createUniversidad, updateUniversidad, deleteUniversidad } from '../controllers/universidades.controller.js';

const router = Router();

router.get('/universidades', authenticate, authorize('universidades', 'read'), listUniversidades);
router.post('/universidades', authenticate, authorize('universidades', 'create'), createUniversidad);
router.put('/universidades/:id', authenticate, authorize('universidades', 'update'), updateUniversidad);
router.delete('/universidades/:id', authenticate, authorize('universidades', 'delete'), deleteUniversidad);

export default router;
