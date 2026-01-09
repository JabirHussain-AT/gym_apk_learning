import express from 'express';
import * as reminderController from './reminders.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = express.Router();

router.use(protect);
router.use(restrictTo('OWNER'));

router.get('/check', reminderController.checkExpiring);
router.post('/send', reminderController.sendReminder);

export default router;
