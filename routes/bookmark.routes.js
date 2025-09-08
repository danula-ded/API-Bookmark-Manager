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
 *     responses:
 *       200:
 *         description: OK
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
 *     responses:
 *       200:
 *         description: OK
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
 *     responses:
 *       200:
 *         description: OK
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
 *     responses:
 *       201:
 *         description: Created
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
 *     requestBody:
 *       required: true
 *     responses:
 *       200:
 *         description: OK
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
 *     responses:
 *       204:
 *         description: No Content
 */
router.delete('/:id', param('id').isMongoId(), validate, remove);

export default router;
