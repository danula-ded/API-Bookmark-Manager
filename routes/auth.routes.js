import { Router } from 'express';
import { body } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { register, login, me } from '../controllers/auth.controller.js';
import { authRequired } from '../middleware/auth.js';

const router = Router();

router.post('/register',
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    validate,
    register
);

router.post('/login',
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    validate,
    login
);

router.get('/me', authRequired, me);

export default router;


