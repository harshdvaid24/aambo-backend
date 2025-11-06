import express from 'express';
import { getUser, updateUser } from '../controllers/userController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/:id', authenticate, getUser);
router.put('/:id', authenticate, updateUser);

export default router;
