import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { validate } from '../middleware/validate.js';
import { authRequired } from '../middleware/auth.js';
import { list, getOne, create, update, remove, search } from '../controllers/bookmark.controller.js';

const router = Router();
router.use(authRequired);

router.get('/',
    query('limit').optional().isInt({ min: 1, max: 100 }),
    query('page').optional().isInt({ min: 1 }),
    validate,
    list
);

router.get('/search',
    query('q').optional().isString(),
    validate,
    search
);

router.get('/:id',
    param('id').isMongoId(),
    validate,
    getOne
);

router.post('/',
    body('url').isURL(),
    body('title').optional().isString(),
    body('description').optional().isString(),
    body('tags').optional().isArray(),
    body('isFavorite').optional().isBoolean(),
    validate,
    create
);

router.put('/:id',
    param('id').isMongoId(),
    body('url').optional().isURL(),
    body('title').optional().isString(),
    body('description').optional().isString(),
    body('tags').optional().isArray(),
    body('isFavorite').optional().isBoolean(),
    validate,
    update
);

router.delete('/:id',
    param('id').isMongoId(),
    validate,
    remove
);

export default router;


