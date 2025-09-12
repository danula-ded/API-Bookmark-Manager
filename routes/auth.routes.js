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
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RegisterRequest'
 *           examples:
 *             valid:
 *               value:
 *                 email: user@example.com
 *                 password: password123
 *                 name: User
 *     responses:
 *       201:
 *         description: Created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthTokenResponse'
 *             examples:
 *               sample:
 *                 value:
 *                   token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                   user:
 *                     id: 665fb9a4c7b0e01cbd6f0f10
 *                     email: user@example.com
 *                     name: User
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       409:
 *         description: Conflict - email already registered
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/LoginRequest'
 *           examples:
 *             valid:
 *               value:
 *                 email: user@example.com
 *                 password: password123
 *     responses:
 *       200:
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/AuthTokenResponse'
 *             examples:
 *               sample:
 *                 value:
 *                   token: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
 *                   user:
 *                     id: 665fb9a4c7b0e01cbd6f0f10
 *                     email: user@example.com
 *                     name: User
 *       400:
 *         $ref: '#/components/responses/ValidationError'
 *       401:
 *         description: Invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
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
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 user:
 *                   $ref: '#/components/schemas/User'
 *             examples:
 *               sample:
 *                 value:
 *                   user:
 *                     id: 665fb9a4c7b0e01cbd6f0f10
 *                     email: test@example.com
 *                     name: Test User
 *       401:
 *         $ref: '#/components/responses/UnauthorizedError'
 */
router.get('/me', authRequired, me);

export default router;
