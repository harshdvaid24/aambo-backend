import express from 'express';
import { getFamilyTree, createFamilyTree, addFamilyMember } from '../controllers/familyController';
import { authenticate } from '../middleware/auth';

const router = express.Router();

router.get('/tree/:treeId', authenticate, getFamilyTree);
router.post('/tree', authenticate, createFamilyTree);
router.post('/member', authenticate, addFamilyMember);

export default router;
