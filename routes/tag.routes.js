import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { listTags } from '../controllers/tag.controller.js';

const router = Router();
router.use(authRequired);
router.get('/', listTags);
export default router;


