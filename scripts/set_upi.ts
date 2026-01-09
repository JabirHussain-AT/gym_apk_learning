
import mongoose from 'mongoose';
import { Gym } from '../src/models';
import dotenv from 'dotenv';

dotenv.config();

const updateUpi = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL as string);
        console.log('Connected to DB');

        const upiId = 'raafifathipa-1@okaxis';

        // Update all gyms for now
        const result = await Gym.updateMany({}, { upiId });

        console.log(`Updated ${result.modifiedCount} gyms with UPI ID: ${upiId}`);
        process.exit(0);
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

updateUpi();
