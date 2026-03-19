import express from 'express';
import { bookSeats, cancelBooking, myBookings } from '../controllers/bookingController.js';
import protect from '../middlewares/authMiddleware.js';

const bookingRouter = express.Router();

bookingRouter.use(protect);

bookingRouter.post('/book', bookSeats);
bookingRouter.patch('/:bookingId/cancel', cancelBooking);
bookingRouter.get('/mybookings', myBookings);

export default bookingRouter;