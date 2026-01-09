import mongoose, { Schema, Document } from 'mongoose';

export enum PlanType {
    MONTHLY = 'MONTHLY',
    QUARTERLY = 'QUARTERLY',
    YEARLY = 'YEARLY'
}

export enum SubscriptionStatus {
    ACTIVE = 'ACTIVE',
    EXPIRED = 'EXPIRED'
}

export interface ISubscription extends Document {
    userId: mongoose.Types.ObjectId;
    planType: PlanType;
    startDate: Date;
    endDate: Date;
    feeAmount: number;
    trainingTypes?: string[];
    status: SubscriptionStatus;
}

const SubscriptionSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    planType: { type: String, enum: Object.values(PlanType), required: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    feeAmount: { type: Number, required: true },
    trainingTypes: [{ type: String }],
    status: { type: String, enum: Object.values(SubscriptionStatus), default: SubscriptionStatus.ACTIVE }
}, { timestamps: true });

export const Subscription = mongoose.model<ISubscription>('Subscription', SubscriptionSchema);
