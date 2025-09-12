import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import {
  list,
  getOne,
  create,
  update,
  remove,
  search,
} from '../controllers/bookmark.controller.js';

const router = Router();
router.use(authRequired);

/**
 * @openapi
 * /api/bookmarks:
 *   get:
 *     tags: [Bookmarks]
 *     summary: List bookmarks
 *     parameters:
 *       - in: query
 *         name: limit
 *         schema: { type: integer, minimum: 1, maximum: 100 }
 *       - in: query
 *         name: page
 *         schema: { type: integer, minimum: 1 }
 *       - in: query
 *         name: tag
 *         schema: { type: string }
 *       - in: query
 *         name: favorite
 *         schema: { type: string, enum: ["true","false"] }
 *       - in: query
 *         name: q
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Pagination'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get(
  '/',
  query('limit').optional().isInt({ min: 1, max: 100 }),
  query('page').optional().isInt({ min: 1 }),
  validate,
  list,
);

/**
 * @openapi
 * /api/bookmarks/search:
 *   get:
 *     tags: [Bookmarks]
 *     summary: Search bookmarks
 *     parameters:
 *       - in: query
 *         name: q
 *         required: false
 *         schema: { type: string }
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
 *                     $ref: '#/components/schemas/Bookmark'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/search', query('q').optional().isString(), validate, search);

/**
 * @openapi
 * /api/bookmarks/{id}:
 *   get:
 *     tags: [Bookmarks]
 *     summary: Get bookmark by id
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
 *               $ref: '#/components/schemas/Bookmark'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/:id', param('id').isMongoId(), validate, getOne);

/**
 * @openapi
 * /api/bookmarks:
 *   post:
 *     tags: [Bookmarks]
 *     summary: Create bookmark
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookmarkCreateRequest'
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Bookmark'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.post(
  '/',
  body('url').isURL(),
  body('title').optional().isString(),
  body('description').optional().isString(),
  body('tags').optional().isArray(),
  body('isFavorite').optional().isBoolean(),
  validate,
  create,
);

/**
 * @openapi
 * /api/bookmarks/{id}:
 *   put:
 *     tags: [Bookmarks]
 *     summary: Update bookmark
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookmarkUpdateRequest'
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Bookmark'
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.put(
  '/:id',
  param('id').isMongoId(),
  body('url').optional().isURL(),
  body('title').optional().isString(),
  body('description').optional().isString(),
  body('tags').optional().isArray(),
  body('isFavorite').optional().isBoolean(),
  validate,
  update,
);

/**
 * @openapi
 * /api/bookmarks/{id}:
 *   delete:
 *     tags: [Bookmarks]
 *     summary: Delete bookmark
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: No Content
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       404:
 *         $ref: '#/components/responses/NotFoundError'
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.delete('/:id', param('id').isMongoId(), validate, remove);

export default router;
