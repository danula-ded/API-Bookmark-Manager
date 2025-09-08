import { Router } from 'express';
import { body, param } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { shorten, myUrls, stats, redirect } from '../controllers/shortener.controller.js';

const router = Router();

router.post('/shorten',
    authRequired,
    body('url').isURL(),
    body('expiresAt').optional().isISO8601(),
    body('bookmarkId').optional().isMongoId(),
    validate,
    shorten
);

router.get('/urls', authRequired, myUrls);
router.get('/urls/:id/stats', authRequired, param('id').isMongoId(), validate, stats);

// Public redirect
router.get('/s/:shortCode', param('shortCode').isString(), validate, redirect);

export default router;


