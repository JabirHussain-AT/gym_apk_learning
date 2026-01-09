import cron from 'node-cron';
import { Subscription, SubscriptionStatus } from '../models/Subscription';

export const initCronJobs = () => {
    // Run at 12:01 AM every day
    cron.schedule('1 0 * * *', async () => {
        console.log('Running daily expiry check cron job...');
        try {
            const now = new Date();
            const result = await Subscription.updateMany(
                {
                    status: SubscriptionStatus.ACTIVE,
                    endDate: { $lt: now }
                },
                {
                    status: SubscriptionStatus.EXPIRED
                }
            );
            console.log(`Cron job completed. Updated ${result.modifiedCount} subscriptions to EXPIRED.`);
        } catch (error) {
            console.error('Error in daily expiry check cron job:', error);
        }
    });
    console.log('Cron jobs initialized.');
};
