import { User, Payment, PaymentMethod, PaymentStatus } from '../../models';
import { AppError } from '../../utils/AppError';

export const generatePaymentLink = async (userId: string, amount: number, paymentId?: string) => {
    // 1. Get User and Gym details (Gym UPI ID)
    const user = await User.findById(userId).populate('gym');

    if (!user || !(user as any).gym || !(user as any).gym.upiId) {
        throw new AppError('Gym UPI ID not configured or user not found', 400);
    }

    const upiId = (user as any).gym.upiId;
    const name = user.profile?.name || 'Member';
    const gymName = (user as any).gym.name;

    // 2. Generate UPI Link
    // Format: upi://pay?pa=<upi_id>&pn=<payee_name>&am=<amount>&tn=<note>&cu=INR
    // tn (Transaction Note) could be "Gym Fee"
    // Encode components
    const note = `Gym Fee for ${name}`;

    // Construct URL
    const upiUrl = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(gymName)}&am=${amount}&tn=${encodeURIComponent(note)}&cu=INR`;

    return upiUrl;
};

export const recordPayment = async (data: any, ownerId: string) => {
    const { userId, amount, method, transactionId, subscriptionId } = data;

    // Verify owner permission?
    const owner = await User.findById(ownerId);
    const member = await User.findById(userId);

    if (!owner?.gymId || !member?.gymId || member.gymId.toString() !== owner.gymId.toString()) {
        throw new AppError('Member not found in your gym', 404);
    }

    const payment = await Payment.create({
        userId: userId,
        amount: parseFloat(amount),
        method: method,
        transactionId,
        subscriptionId,
        status: PaymentStatus.PAID
    });

    // Update Subscription status to ACTIVE if it was EXPIRED? 
    // Or extend expiry? Logic depends on "Renew" vs "Pay Due".
    // For now, simple record.

    return payment;
};

export const getMemberPayments = async (memberId: string, ownerId: string) => {
    // Check access
    const owner = await User.findById(ownerId);
    const member = await User.findById(memberId);

    if (!owner?.gymId || !member?.gymId || member.gymId.toString() !== owner.gymId.toString()) {
        throw new AppError('Not authorized', 403);
    }

    const payments = await Payment.find({ userId: memberId }).sort({ date: -1 });
    return payments;
}
