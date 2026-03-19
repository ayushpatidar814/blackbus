import mongoose from "mongoose"
import { Booking } from "../models/BookingModel.js"
import { Trip } from "../models/tripModel.js";
import { AuditLog } from "../models/auditLogModel.js";

const bookSeats = async (req, res) => {
    const session = await mongoose.startSession()
    session.startTransaction();
    
    try {
        const { tripId, seats } = req.body;

        if(!tripId || !seats?.length){
            await session.abortTransaction();
            session.endSession();
            return res.json({success: false, message: "TripId and Seats are required"})
        }

        const trip = await Trip.findOneAndUpdate(
            {
                _id: tripId,
                "seats.seatNumber": { $all: seats },
                "seats": {
                    $not: {
                        $elemMatch: {
                            seatNumber: { $in: seats },
                            isBooked: true,
                        },
                    },
                },
            },
            {
                $set: {
                    "seats.$[elem].isBooked": true,
                },
            },
            {
                arrayFilters: [{ "elem.seatNumber": { $in: seats }}],
                new: true,
                session,
            }
        );

        if(!trip){
            await session.abortTransaction();
            session.endSession();
            return res.json({success: false, message: "Some seats are already booked"})
        }

        const [booking] = await Booking.create([{
            userId: req.user._id,
            tripId,
            seats,
            status: "CONFIRMED",
        }], { session })

        await session.commitTransaction();
        session.endSession();

        await AuditLog.create({
            userId: req.user._id,
            role: req.user.role,
            action: "CREATE_BOOKING",
            entity: "BOOKING",
            entityId: booking._id
        })

        res.json({success: true, data: booking, message: "Seats booked"})
        
    } catch (error) {
        console.log(error)

        await session.abortTransaction();
        session.endSession();

        res.json({success: false, message: error.message})
    }
}

const cancelBooking = async (req, res) => {
    const session = await mongoose.startSession();
    session.startTransaction();
    
    try {
        const { bookingId } = req.params;

        const booking = await Booking.findById(bookingId).session(session);

        if(!booking){
            await session.abortTransaction();
            session.endSession();
            return res.json({success: false, message: "Booking not found"})
        }
        
        if(booking.status === "CANCELLED"){
            await session.abortTransaction();
            session.endSession();
            return res.json({success: false, message: "Booking already cancelled"})
        }
        
        if(booking.userId.toString() !== req.user._id.toString()){
            await session.abortTransaction();
            session.endSession();
            return res.json({success: false, message: "Unauthorized"})
        }

        //free seats
        await Trip.updateOne(
            { _id: booking.tripId },
            {
                $set: {
                "seats.$[elem].isBooked": false,
                },
            },
            {
                arrayFilters: [{ "elem.seatNumber": { $in: booking.seats } }],
                session,
            }
        );

        // cancel booking
        booking.status = "CANCELLED";

        //issuing refund
        const refundAmount = "FULL_REFUND";

        await booking.save({ session });

        await session.commitTransaction();
        session.endSession();

        //audit log
        await AuditLog.create({
            userId: req.user._id,
            role: req.user.role,
            action: "CANCEL_BOOKING",
            entity: "BOOKING",
            entityId: booking._id
        })

        res.json({success: true, refund: refundAmount, message: "Booking cancelled"})
    } catch (error) {
        console.log(error)

        await session.abortTransaction();
        session.endSession();

        res.json({success: false, message: error.message})
    }
}

const myBookings = async (req, res) => {
    try {
        const bookings = await Booking.find({
            userId: req.user._id
        })
        .populate()
        .sort({ createdAt: -1});

        res.json({success: true, data: bookings, message: "fetched bookings"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

export { bookSeats, cancelBooking, myBookings };