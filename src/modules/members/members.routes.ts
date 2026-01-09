import express from 'express';
import * as memberController from './members.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = express.Router();

router.use(protect); // All routes protected
router.use(restrictTo('OWNER', 'TRAINER')); // Only Owner/Trainer can manage members

router.post('/', memberController.createMember);
router.get('/', memberController.getAllMembers);
router.patch('/:id/suspend', memberController.suspendMember);
router.patch('/:id/activate', memberController.activateMember);

export default router;
