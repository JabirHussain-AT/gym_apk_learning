import mongoose, { Schema, Document } from 'mongoose';

export interface IReminder extends Document {
    userId: mongoose.Types.ObjectId;
    message: string;
    isSent: boolean;
    scheduledFor: Date;
}

const ReminderSchema: Schema = new Schema({
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true },
    isSent: { type: Boolean, default: false },
    scheduledFor: { type: Date, required: true }
}, { timestamps: true });

export const Reminder = mongoose.model<IReminder>('Reminder', ReminderSchema);
