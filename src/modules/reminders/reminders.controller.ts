import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import * as reminderService from './reminders.service';

export const checkExpiring = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { days } = req.query; // e.g. 3 or 0
    const d = days ? parseInt(days as string) : 0;
    const list = await reminderService.checkExpiringMembers((req.user!._id as any).toString(), d);
    sendResponse(res, 200, true, `Members expiring in ${d} days`, list);
});

export const sendReminder = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const { memberId } = req.body;
    const result = await reminderService.createReminder((req.user!._id as any).toString(), memberId);
    sendResponse(res, 200, true, 'Reminder Generated', result);
});
