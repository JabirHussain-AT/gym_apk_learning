import { Request, Response, NextFunction } from 'express';
import { catchAsync } from '../../utils/catchAsync';
import { sendResponse } from '../../utils/response';
import { User, Payment, Subscription, SubscriptionStatus } from '../../models';
import mongoose from 'mongoose';
import * as reminderService from '../reminders/reminders.service';

export const getDashboardStats = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
    const ownerId = req.user!._id;
    const { range } = req.query; // 'today', 'week', 'month', 'year', 'all'

    const owner = await User.findById(ownerId);
    if (!owner?.gymId) return res.status(404).json({ message: 'Gym not found' });

    // Date Range Logic for Revenue
    let dateFilter: any = {};
    const now = new Date();
    if (range === 'today') {
        const start = new Date(); start.setHours(0, 0, 0, 0);
        dateFilter = { date: { $gte: start } };
    } else if (range === 'week') {
        const start = new Date(); start.setDate(start.getDate() - 7);
        dateFilter = { date: { $gte: start } };
    } else if (range === 'month') {
        const start = new Date(); start.setMonth(start.getMonth() - 1);
        dateFilter = { date: { $gte: start } };
    }
    // 'all' implies no filter

    // 1. Total Revenue (Filtered)
    // Find all members of this gym first
    const members = await User.find({ gymId: owner.gymId }).select('_id');
    const memberIds = members.map(m => m._id);

    const revenueAgg = await Payment.aggregate([
        { $match: { userId: { $in: memberIds }, ...dateFilter } },
        { $group: { _id: null, total: { $sum: '$amount' } } }
    ]);
    const totalRevenue = revenueAgg[0]?.total || 0;


    // 2. Pending Dues (Snapshot - Current)
    // We need to re-use the logic from members.service.getAllMembers or re-implement efficient aggregation.
    // Efficient aggregation:
    // For each member, sum(subscription fees expected) - sum(payments made).
    // This is complex in aggregation. 
    // Simple approach: Fetch all members with their subs/payments (like getAllMembers) and sum up.
    // Re-using service logic is cleaner but might be slow if 1000s members.
    // Let's copy-paste the logic for now or import it? 
    // Importing 'getAllMembers' calls might fetch too much data.
    // Let's implement a lighter version here or just fetch 'getAllMembers' and reduce.

    // We can use the service function!
    const { getAllMembers } = require('../members/members.service');
    // Note: getAllMembers expects ownerId.
    const allMembers = await getAllMembers(ownerId.toString(), {});

    const totalPending = allMembers.reduce((sum: number, m: any) => sum + (m.pendingDues || 0), 0);
    const totalMembers = allMembers.length;
    const activeMembers = allMembers.filter((m: any) => m.activeSubscription?.status === 'ACTIVE').length;
    const expiredMembers = totalMembers - activeMembers;


    // 3. Expiring in 3 Days Count (for Dashboard Alert)
    // We can reuse reminderService logic.
    // If we want exact 3 days:
    const expiringSoonList = await reminderService.checkExpiringMembers(ownerId.toString(), 3);
    const expiringIn3Days = expiringSoonList.length;

    sendResponse(res, 200, true, 'Stats fetched', {
        totalRevenue,
        totalPending,
        totalMembers,
        activeMembers,
        expiredMembers,
        expiringIn3Days
    });
});
