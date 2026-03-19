import express from 'express';
import { getSeats, searchTrip } from '../controllers/tripController.js';

const tripRouter = express.Router();

tripRouter.post('/search', searchTrip);
tripRouter.get('/:tripId/seats', getSeats);

export default tripRouter;