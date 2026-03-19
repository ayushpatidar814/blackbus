import express from 'express';
import { configDotenv } from 'dotenv';
import connectDB from './config/db.js';
import userRouter from './routes/userRoutes.js';
import adminRouter from './routes/adminRoutes.js';
import bookingRouter from './routes/bookingRoutes.js';
import tripRouter from './routes/tripRoutes.js';
import auditRouter from './routes/auditRoutes.js';

configDotenv();
connectDB();

const app = express();
const port = process.env.PORT || 4000;

app.use(express.json());

app.use('/api/v1/users', userRouter);
app.use('/api/v1/admin', adminRouter);
app.use('/api/v1/bookings', bookingRouter);
app.use('/api/v1/trips', tripRouter);
app.use('/api/v1/audit', auditRouter);

app.get('/', (req, res) => {
    res.send("Server is running...")
})

app.listen(port, () => {
    console.log(`Server is running at ${port}`)
});
