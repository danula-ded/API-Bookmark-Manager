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
 *     responses:
 *       201:
 *         description: Created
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
 *     responses:
 *       200:
 *         description: OK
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
 *     responses:
 *       302:
 *         description: Found
 */
router.get('/s/:shortCode', param('shortCode').isString(), validate, redirect);

export default router;
