import mongoose, { Schema, Document } from 'mongoose';

export enum Role {
    OWNER = 'OWNER',
    MEMBER = 'MEMBER',
    TRAINER = 'TRAINER'
}

export interface IUser extends Document {
    phone: string;
    password?: string;
    role: Role;
    access: boolean;
    isSuspended: boolean;
    gymId?: mongoose.Types.ObjectId;
    profile?: {
        name: string;
        age?: number;
        gender?: string;
        address?: string;
        admissionDate?: Date;
        weight?: number;
        height?: number;
        trainingTypes?: string[];
        workoutTime?: string;
        moreInfo?: string;
    };
}

const UserSchema: Schema = new Schema({
    phone: { type: String, required: true, unique: true },
    password: { type: String },
    role: { type: String, enum: Object.values(Role), default: Role.MEMBER },
    access: { type: Boolean, default: false },
    isSuspended: { type: Boolean, default: false },
    gymId: { type: Schema.Types.ObjectId, ref: 'Gym' },
    profile: {
        name: { type: String },
        age: { type: Number },
        gender: { type: String },
        address: { type: String },
        admissionDate: { type: Date, default: Date.now },
        weight: { type: Number },
        height: { type: Number },
        trainingTypes: [{ type: String }],
        workoutTime: { type: String },
        moreInfo: { type: String }
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// Virtuals
UserSchema.virtual('gym', {
    ref: 'Gym',
    localField: 'gymId',
    foreignField: '_id',
    justOne: true
});

UserSchema.virtual('subscriptions', {
    ref: 'Subscription',
    localField: '_id',
    foreignField: 'userId'
});

UserSchema.virtual('payments', {
    ref: 'Payment',
    localField: '_id',
    foreignField: 'userId'
});

export const User = mongoose.model<IUser>('User', UserSchema);
