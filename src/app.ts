import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import dotenv from 'dotenv';
import mongoose from 'mongoose';

dotenv.config();

import statsRouter from './modules/stats/stats.routes';

const app = express();

app.use(helmet());
app.use(compression());
app.use(cors());
app.use(express.json());

// Basic health check
app.get('/', (req, res) => {
    res.send('Gym Management API is running');
});

import routes from './routes';
import { errorHandler } from './middlewares/errorHandler';

app.use('/api/v1', routes);
app.use('/api/v1/stats', statsRouter);

app.use(errorHandler);


import { initCronJobs } from './services/cron';

const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await mongoose.connect(process.env.DATABASE_URL as string);
        console.log('Connected to Database (Mongoose)');
        initCronJobs();
        app.listen(PORT, () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error('Database connection failed', error);
        process.exit(1);
    }
};

start();

export { app };
