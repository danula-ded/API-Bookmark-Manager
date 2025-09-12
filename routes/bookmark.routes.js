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
 *             examples:
 *               sample:
 *                 value:
 *                   items:
 *                     - _id: 665fb9a4c7b0e01cbd6f0f20
 *                       url: https://example1.com
 *                       title: Example 1
 *                       description: A test bookmark
 *                       tags: [test]
 *                       userId: 665fb9a4c7b0e01cbd6f0f10
 *                       isFavorite: true
 *                       meta: { ogTitle: '', ogDescription: '', ogImage: '' }
 *                       createdAt: 2025-09-12T10:00:00.000Z
 *                       updatedAt: 2025-09-12T10:00:00.000Z
 *                   total: 1
 *                   page: 1
 *                   pages: 1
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
 *             examples:
 *               sample:
 *                 value:
 *                   items:
 *                     - _id: 665fb9a4c7b0e01cbd6f0f21
 *                       url: https://python.com
 *                       title: Python Tutorial
 *                       description: Learn Python programming
 *                       tags: [programming, python]
 *                       userId: 665fb9a4c7b0e01cbd6f0f10
 *                       isFavorite: false
 *                       meta: { ogTitle: '', ogDescription: '', ogImage: '' }
 *                       createdAt: 2025-09-12T10:00:00.000Z
 *                       updatedAt: 2025-09-12T10:00:00.000Z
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
 *             examples:
 *               sample:
 *                 value:
 *                   _id: 665fb9a4c7b0e01cbd6f0f21
 *                   url: https://example.com
 *                   title: Test Bookmark
 *                   description: ''
 *                   tags: []
 *                   userId: 665fb9a4c7b0e01cbd6f0f10
 *                   isFavorite: false
 *                   meta: { ogTitle: '', ogDescription: '', ogImage: '' }
 *                   createdAt: 2025-09-12T10:00:00.000Z
 *                   updatedAt: 2025-09-12T10:00:00.000Z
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
 *             examples:
 *               sample:
 *                 value:
 *                   _id: 665fb9a4c7b0e01cbd6f0f22
 *                   url: https://example.com
 *                   title: Example Site
 *                   description: A test bookmark
 *                   tags: [test, example]
 *                   userId: 665fb9a4c7b0e01cbd6f0f10
 *                   isFavorite: false
 *                   meta: { ogTitle: '', ogDescription: '', ogImage: '' }
 *                   createdAt: 2025-09-12T10:00:00.000Z
 *                   updatedAt: 2025-09-12T10:00:00.000Z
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
 *             examples:
 *               sample:
 *                 value:
 *                   _id: 665fb9a4c7b0e01cbd6f0f21
 *                   url: https://example.com
 *                   title: Updated Title
 *                   description: Updated description
 *                   tags: [updated]
 *                   userId: 665fb9a4c7b0e01cbd6f0f10
 *                   isFavorite: true
 *                   meta: { ogTitle: '', ogDescription: '', ogImage: '' }
 *                   createdAt: 2025-09-12T10:00:00.000Z
 *                   updatedAt: 2025-09-12T10:05:00.000Z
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
