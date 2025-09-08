import { Router } from 'express';
import { authRequired } from '../middleware/auth.js';
import { listTags } from '../controllers/tag.controller.js';

const router = Router();
router.use(authRequired);
/**
 * @openapi
 * /api/tags:
 *   get:
 *     tags: [Tags]
 *     summary: List tags with counts
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/', listTags);
export default router;
