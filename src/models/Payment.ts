import mongoose, { Schema, Document } from 'mongoose';

export enum PaymentStatus {
    PAID = 'PAID',
    PARTIAL = 'PARTIAL',
    PENDING = 'PENDING'
}

export enum PaymentMethod {
    CASH = 'CASH',
    UPI = 'UPI',
    ONLINE = 'ONLINE'
}

export interface IPayment extends Document {
    userId: mongoose.Types.ObjectId;
    subscriptionId?: mongoose.Types.ObjectId;
    amount: number;
    date: Date;
    status: PaymentStatus;
    method: PaymentMethod;
    transactionId?: string;
}

const PaymentSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    subscriptionId: { type: Schema.Types.ObjectId, ref: 'Subscription' },
    amount: { type: Number, required: true },
    date: { type: Date, default: Date.now },
    status: { type: String, enum: Object.values(PaymentStatus), default: PaymentStatus.PAID },
    method: { type: String, enum: Object.values(PaymentMethod), default: PaymentMethod.CASH },
    transactionId: { type: String }
}, { timestamps: true });

export const Payment = mongoose.model<IPayment>('Payment', PaymentSchema);
