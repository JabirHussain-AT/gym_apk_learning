import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import * as paymentService from './payments.service';

export const generateLink = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { userId, amount } = req.body;
    const link = await paymentService.generatePaymentLink(userId, amount);
    sendResponse(res, 200, true, 'Payment link generated', { link });
});

export const createPayment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await paymentService.recordPayment(req.body, (req.user!._id as any).toString());
    sendResponse(res, 201, true, 'Payment recorded', result);
});

export const getMemberPayments = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { memberId } = req.params;
    const result = await paymentService.getMemberPayments(memberId, (req.user!._id as any).toString());

    sendResponse(res, 200, true, 'Payments fetched', result);
});

export const redirectPayment = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { userId } = req.params;
    const { amount } = req.query;

    if (!userId || !amount) {
        return res.status(400).send('Invalid Link');
    }

    const link = await paymentService.generatePaymentLink(userId, parseFloat(amount as string));
    res.redirect(link);
});
