import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { register, login, me } from '../controllers/auth.controller.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

/**
 * @openapi
 * /api/auth/register:
 *   post:
 *     tags: [Auth]
 *     summary: Register a new user
 *     requestBody:
 *       required: true
 *     responses:
 *       201:
 *         description: Created
 */
router.post(
  '/register',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  validate,
  register,
);

/**
 * @openapi
 * /api/auth/login:
 *   post:
 *     tags: [Auth]
 *     summary: Login user
 *     requestBody:
 *       required: true
 *     responses:
 *       200:
 *         description: OK
 */
router.post(
  '/login',
  body('email').isEmail(),
  body('password').isLength({ min: 6 }),
  validate,
  login,
);

/**
 * @openapi
 * /api/auth/me:
 *   get:
 *     tags: [Auth]
 *     summary: Get current user profile
 *     responses:
 *       200:
 *         description: OK
 */
router.get('/me', authRequired, me);

export default router;
