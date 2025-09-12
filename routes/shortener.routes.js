import { Router } from 'express';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { shorten, myUrls, stats, redirect } from '../controllers/shortener.controller.js';

const router = Router();

/**
 * @openapi
 * /api/shorten:
 *   post:
 *     tags: [Shortener]
 *     summary: Create a short URL
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ShortenCreateRequest'
 *           examples:
 *             basic:
 *               value:
 *                 url: https://example.com
 *             withExpiration:
 *               value:
 *                 url: https://example.com
 *                 expiresAt: 2025-12-31T23:59:59.000Z
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ShortLink'
 *             examples:
 *               sample:
 *                 value:
 *                   _id: 665fb9a4c7b0e01cbd6f0f30
 *                   shortCode: abc123X
 *                   originalUrl: https://example.com
 *                   bookmarkId: null
 *                   userId: 665fb9a4c7b0e01cbd6f0f10
 *                   clicks: 0
 *                   clickHistory: []
 *                   createdAt: 2025-09-12T10:00:00.000Z
 *                   updatedAt: 2025-09-12T10:00:00.000Z
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */

router.post(
  '/shorten',
  authRequired,
  body('url').isURL(),
  body('expiresAt').optional().isISO8601(),
  body('bookmarkId').optional().isMongoId(),
  validate,
  shorten,
);

/**
 * @openapi
 * /api/urls:
 *   get:
 *     tags: [Shortener]
 *     summary: List my short URLs
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 items:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/ShortLink'
 *             examples:
 *               sample:
 *                 value:
 *                   items:
 *                     - _id: 665fb9a4c7b0e01cbd6f0f30
 *                       shortCode: abc123X
 *                       originalUrl: https://example.com
 *                       userId: 665fb9a4c7b0e01cbd6f0f10
 *                       clicks: 0
 *                       clickHistory: []
 *                       createdAt: 2025-09-12T10:00:00.000Z
 *                       updatedAt: 2025-09-12T10:00:00.000Z
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/urls', authRequired, myUrls);
/**
 * @openapi
 * /api/urls/{id}/stats:
 *   get:
 *     tags: [Shortener]
 *     summary: Get short URL stats by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ShortLink'
 *             examples:
 *               sample:
 *                 value:
 *                   _id: 665fb9a4c7b0e01cbd6f0f30
 *                   shortCode: abc123X
 *                   originalUrl: https://example.com
 *                   clicks: 1
 *                   clickHistory:
 *                     - timestamp: 2025-09-12T10:05:00.000Z
 *                       ipAddress: 127.0.0.1
 *                       userAgent: Mozilla/5.0
 *                   createdAt: 2025-09-12T10:00:00.000Z
 *                   updatedAt: 2025-09-12T10:05:00.000Z
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/urls/:id/stats', authRequired, param('id').isMongoId(), validate, stats);

// Public redirect
/**
 * @openapi
 * /api/s/{shortCode}:
 *   get:
 *     tags: [Shortener]
 *     summary: Redirect by short code
 *     parameters:
 *       - in: path
 *         name: shortCode
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       302:
 *         description: Found
 *       404:
 *         description: Not Found
 *       410:
 *         description: Link expired
 */
router.get('/s/:shortCode', param('shortCode').isString(), validate, redirect);

export default router;
