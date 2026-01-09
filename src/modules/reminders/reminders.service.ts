import { User, Subscription, Reminder, SubscriptionStatus } from '../../models';
import { AppError } from '../../utils/AppError';

import * as paymentService from '../payments/payments.service';

export const checkExpiringMembers = async (ownerId: string, daysIdx: number) => {
    // Find gym
    const owner = await User.findById(ownerId);
    if (!owner?.gymId) throw new AppError('Gym not found', 404);

    // Calc target date
    // Today + daysIdx
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const targetDate = new Date(today);
    targetDate.setDate(targetDate.getDate() + daysIdx);

    // Find subscriptions expiring on targetDate (or <= targetDate if "Expired today" implies catch up?)
    // "Expiring in 3 days": expiry == today + 3
    // "Expired today": expiry == today
    // Let's search for strict date match for "Expiring in 3 days".
    // Or range [target, target+23:59:59]

    const nextDay = new Date(targetDate);
    nextDay.setDate(nextDay.getDate() + 1);

    // Find users of this gym first? Or find subscriptions and populate user?
    // Mongoose approach: Find subscriptions (filtered), populate user, filter user by gymId?
    // Better: Find subscriptions where user is in gym?
    // Subscriptions don't have gymId. User has.

    // 1. Get all Member IDs of this gym
    const members = await User.find({ gymId: owner.gymId, role: 'MEMBER' }).select('_id');
    const memberIds = members.map(m => m._id);

    // 2. Find subscriptions
    // 2. Find subscriptions
    let query: any = {
        userId: { $in: memberIds },
        status: SubscriptionStatus.ACTIVE // Only check active subs that are expiring/expired
    };

    if (daysIdx < 0) {
        // Find ALREADY EXPIRED (endDate < today)
        query.endDate = { $lt: today };
    } else {
        // Find expiring on specific range [target, target+1]
        // Default logic was single day match.
        query.endDate = { $gte: targetDate, $lt: nextDay };
    }

    const subscriptions = await Subscription.find(query).populate('userId');

    return subscriptions.map((sub: any) => ({
        id: sub.userId?._id,
        name: sub.userId?.profile?.name,
        phone: sub.userId?.phone,
        expiryDate: sub.endDate,
        fee: sub.feeAmount
    }));
};

export const createReminder = async (ownerId: string, memberId: string) => {
    // Check constraints
    const owner = await User.findById(ownerId);
    const member = await User.findById(memberId).populate({
        path: 'subscriptions',
        match: { status: 'ACTIVE' },
        options: { sort: { endDate: -1 }, limit: 1 }
    });

    if (!owner?.gymId || !member?.gymId || member.gymId.toString() !== owner.gymId.toString()) throw new AppError('Not authorized', 403);

    const subscriptions = (member as any).subscriptions;
    if (!subscriptions || subscriptions.length === 0) throw new AppError('No active subscription', 400);

    const sub = subscriptions[0];
    const daysLeft = Math.ceil((new Date(sub.endDate).getTime() - new Date().getTime()) / (1000 * 3600 * 24));

    // Generate Payment Link
    let paymentLink = '';
    try {
        paymentLink = await paymentService.generatePaymentLink(memberId, sub.feeAmount);
    } catch (e) {
        // Ignore if upi not set
    }

    let message = `Hello ${member.profile?.name || 'Member'}, your gym subscription expires on ${new Date(sub.endDate).toDateString()}. Please pay ${sub.feeAmount}.`;
    if (daysLeft < 0) {
        message = `Hello ${member.profile?.name}, your subscription EXPIRED on ${new Date(sub.endDate).toDateString()}. Please renew immediately.`;
    }

    if (paymentLink) {
        message += `\n\nClick here to pay: ${paymentLink}`;
    }

    // Save reminder log
    await Reminder.create({
        userId: memberId,
        message,
        scheduledFor: new Date(),
        isSent: true // Assuming manual trigger
    });

    // Return whatsapp link
    // Use whatsapp://send for direct app open on mobile
    // Note: 'phone' in database usually implies country code? If not, assume 91 or use as is.
    // Mongoose schema doesn't enforce, usually we store with country code or handle it.
    // Assuming valid phone.
    const whatsappLink = `https://wa.me/${member.phone}?text=${encodeURIComponent(message)}`;

    return { message, whatsappLink };
};
