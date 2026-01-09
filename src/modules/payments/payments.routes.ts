import express from 'express';
import * as paymentController from './payments.controller';
import { protect, restrictTo } from '../../middlewares/auth.middleware';

const router = express.Router();

// Public Route for Redirect
router.get('/pay/:userId', paymentController.redirectPayment);

router.use(protect);
router.use(restrictTo('OWNER'));

router.post('/record', paymentController.createPayment);
router.post('/link', paymentController.generateLink);
router.get('/member/:memberId', paymentController.getMemberPayments);

export default router;
