import express from 'express';
import * as statsController from './stats.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = express.Router();

router.use(protect);
router.use(restrictTo('OWNER'));

router.get('/dashboard', statsController.getDashboardStats);

export default router;
