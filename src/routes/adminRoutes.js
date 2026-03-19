import express from 'express';
import adminAuth from '../middlewares/adminMiddleware.js';
import protect from '../middlewares/authMiddleware.js';
import { addBus, addStops, createRoute, createTrip } from '../controllers/adminController.js';

const adminRouter = express.Router();

adminRouter.use(protect);
adminRouter.use(adminAuth);

adminRouter.post('/bus', addBus);
adminRouter.post('/route', createRoute);
adminRouter.patch('/route/:id/stops', addStops);
adminRouter.post('/trip', createTrip);

export default adminRouter;