import express from 'express';
import authRoutes from '../modules/auth/auth.routes';
import memberRoutes from '../modules/members/members.routes';
import paymentRoutes from '../modules/payments/payments.routes';
import reminderRoutes from '../modules/reminders/reminders.routes';

const router = express.Router();

router.use('/auth', authRoutes);
router.use('/members', memberRoutes);
router.use('/payments', paymentRoutes);
router.use('/reminders', reminderRoutes);

export default router;
