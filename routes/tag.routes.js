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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 tags:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/TagCount'
 *             examples:
 *               sample:
 *                 value:
 *                   tags:
 *                     - tag: javascript
 *                       count: 3
 *                     - tag: tutorial
 *                       count: 2
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/', listTags);
export default router;
