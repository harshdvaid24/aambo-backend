import express from 'express';
import { getSurnames, getPeopleBySurname } from '../controllers/directoryController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/surnames', authenticate, getSurnames);
router.get('/surname/:surname', authenticate, getPeopleBySurname);

export default router;
