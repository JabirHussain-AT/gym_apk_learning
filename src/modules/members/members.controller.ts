import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import * as memberService from './members.service';

export const createMember = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    // req.user.id from middleware
    const result = await memberService.createMember(req.body, (req.user!._id as any).toString());
    sendResponse(res, 201, true, 'Member created successfully', result);
});

export const getAllMembers = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await memberService.getAllMembers((req.user!._id as any).toString(), req.query);
    sendResponse(res, 200, true, 'Members fetched successfully', result);
});

export const suspendMember = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await memberService.suspendMember(req.params.id);
    sendResponse(res, 200, true, 'Member suspended successfully', result);
});

export const activateMember = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const result = await memberService.activateMember(req.params.id);
    sendResponse(res, 200, true, 'Member activated successfully', result);
});
