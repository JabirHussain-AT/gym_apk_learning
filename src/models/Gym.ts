import mongoose, { Schema, Document } from 'mongoose';

export interface IGym extends Document {
    name: string;
    address?: string;
    upiId?: string;
    ownerId: mongoose.Types.ObjectId;
}

const GymSchema: Schema = new Schema({
    name: { type: String, required: true },
    address: { type: String },
    upiId: { type: String },
    ownerId: { type: Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

export const Gym = mongoose.model<IGym>('Gym', GymSchema);
