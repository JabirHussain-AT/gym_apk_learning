import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import * as authService from './auth.service';

export const register = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    console.log('Register Request Body:', req.body);
    const { user, token } = await authService.registerOwner(req.body);
    if (user) {
        console.log('Register Success:', user.id);
    }
    sendResponse(res, 201, true, 'Gym Owner registered successfully', { user, token });
});

export const login = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    console.log('Login Request Body:', req.body);
    const { user, token } = await authService.login(req.body);
    console.log('Login Success:', user.id);
    sendResponse(res, 200, true, 'Logged in successfully', { user, token });
});
