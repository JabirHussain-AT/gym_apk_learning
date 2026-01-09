import { User, Subscription, Payment, Gym, Role, SubscriptionStatus, PlanType, PaymentStatus, PaymentMethod } from '../../models';
import { AppError } from '../../utils/AppError';
import mongoose from 'mongoose';

const calculateExpiry = (startDate: Date, months: number): Date => {
    const d = new Date(startDate);
    const targetMonth = d.getMonth() + months;
    d.setMonth(targetMonth);
    // Handle overflow (e.g., Jan 31 -> Mar 3 if Feb has 28 days)
    // If the day changed, it means overflow occurred. Set to last day of previous month.
    // Actually, setMonth handles overflow by going to next month.
    // Gym usually expects: Jan 31 -> Feb 28.
    // Check if day matches source day.
    const sourceDay = new Date(startDate).getDate();
    if (d.getDate() !== sourceDay) {
        // Overflow happened, go back to last day of previous month (which is the target month)
        // e.g. we landed in March. We want end of Feb.
        d.setDate(0);
    }
    return d;
};

export const createMember = async (data: any, ownerId: string) => {
    const {
        name, phone, age, gender, address,
        planType, admissionDate, feeAmount, amountPaid, paymentMethod,
        trainingType, weight, height, moreInfo, workoutTime
    } = data;

    // Find gym of the owner
    const owner = await User.findById(ownerId).populate('gym');

    if (!owner || !owner.gymId) {
        throw new AppError('Owner not found or no associated gym', 404);
    }

    const existingUser = await User.findOne({ phone });
    if (existingUser) {
        throw new AppError('Member with this phone already exists', 400);
    }

    // Calculate dates
    const start = new Date(admissionDate || new Date());
    let duration = 1;
    if (planType === 'QUARTERLY') duration = 3;
    if (planType === 'YEARLY') duration = 12;

    const end = calculateExpiry(start, duration);

    // Determine Payment Status
    let paymentStatus: PaymentStatus = PaymentStatus.PENDING;
    if (amountPaid >= feeAmount) paymentStatus = PaymentStatus.PAID;
    else if (amountPaid > 0) paymentStatus = PaymentStatus.PARTIAL;

    // 1. Create User/Member
    const newUser = await User.create({
        phone,
        role: Role.MEMBER,
        gymId: owner.gymId,
        profile: {
            name,
            age: age ? parseInt(age) : undefined,
            gender,
            address,
            admissionDate: start,
            weight: weight ? parseFloat(weight) : undefined,
            height: height ? parseFloat(height) : undefined,
            trainingTypes: data.trainingTypes || [],
            workoutTime: data.workoutTime,
            moreInfo
        }
    });

    // 2. Create Subscription
    const newSubscription = await Subscription.create({
        userId: newUser._id,
        planType: planType as PlanType,
        trainingTypes: data.trainingTypes || [],
        startDate: start,
        endDate: end,
        feeAmount: parseFloat(feeAmount),
        status: SubscriptionStatus.ACTIVE
    });

    // 3. Create Payment
    if (amountPaid > 0) {
        await Payment.create({
            amount: parseFloat(amountPaid),
            status: paymentStatus,
            method: paymentMethod as PaymentMethod || PaymentMethod.CASH,
            userId: newUser._id,
            subscriptionId: newSubscription._id,
            date: start
        });
    }

    return newUser;
};

export const getAllMembers = async (ownerId: string, query: any) => {
    // Get gym of owner
    const owner = await User.findById(ownerId);
    if (!owner?.gymId) throw new AppError('Gym not found', 404);

    const members = await User.find({
        gymId: owner.gymId,
        role: Role.MEMBER
    })
        .sort({ createdAt: -1 })
        .populate({
            path: 'subscriptions',
            options: { sort: { createdAt: -1 }, limit: 1 }
        })
        .populate({
            path: 'payments',
            options: { sort: { date: -1 } } // Fetch ALL payments for calculation
        });

    // Client-side mapping
    // Client-side mapping & Calc
    return members.map((m: any) => {
        const sub = m.subscriptions?.[0];
        const payments = m.payments || [];
        const totalPaid = payments.reduce((sum: number, p: any) => sum + p.amount, 0);

        // Calculate Expected Fees
        // Logic: Cycles passed since admission (or sub start) * Fee
        let pendingDues = 0;
        let advanceBalance = 0;
        if (sub) {
            const start = new Date(sub.startDate);
            const now = new Date();
            const fee = sub.feeAmount || 0;

            // Calculate months difference
            let months = (now.getFullYear() - start.getFullYear()) * 12 + (now.getMonth() - start.getMonth());

            if (now.getDate() < start.getDate()) {
                months--;
            }

            const cycles = Math.max(1, months + 1);

            // Adjust for plan duration?
            // If QUARTERLY (3 months), cycles should be div 3?
            // Assuming Fee is "Per Plan Duration".
            // If Plan is MONTHLY, Fee is per month.
            // If Plan is YEARLY, Fee is per year.

            if (sub.planType === 'QUARTERLY') {
                // Cycles of quarters
                // e.g. 4 months passed. That's 2 quarters expected (0-2, 3-5)?
                const quarters = Math.ceil(cycles / 3);
                // expected = quarters * fee
            }
            // For MVP assuming MONTHLY mostly or fee is normalized? 
            // The code uses `calculateExpiry` with duration. 
            // Let's assume Fee is for the Duration.

            let duration = 1;
            if (sub.planType === 'QUARTERLY') duration = 3;
            if (sub.planType === 'YEARLY') duration = 12;

            // Percentage of time passed?
            // Better: How many "durations" have started?
            // months starts at 0.
            // cycles (months+1).
            // expected_count = ceil(cycles / duration)

            const periodsStarted = Math.ceil(cycles / duration);
            const totalExpected = periodsStarted * fee;

            pendingDues = m.isSuspended ? 0 : (totalExpected - totalPaid);

            // If totalPaid > totalExpected, we have an advance.
            if (pendingDues < 0) {
                advanceBalance = Math.abs(pendingDues);
                pendingDues = 0;
            } else {
                advanceBalance = 0;
            }
        }

        return {
            id: m._id,
            name: m.profile?.name,
            phone: m.phone,
            isSuspended: m.isSuspended,
            profile: m.profile, // Return full profile
            activeSubscription: m.subscriptions?.[0],
            lastPayment: m.payments?.[0],
            totalPaid,
            pendingDues,
            advanceBalance
        };
    });
};

export const suspendMember = async (memberId: string) => {
    const user = await User.findByIdAndUpdate(memberId, { isSuspended: true }, { new: true });
    if (!user) throw new AppError('Member not found', 404);
    return user;
};

export const activateMember = async (memberId: string) => {
    const user = await User.findByIdAndUpdate(memberId, { isSuspended: false }, { new: true });
    if (!user) throw new AppError('Member not found', 404);
    return user;
};
