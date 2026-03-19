import mongoose from 'mongoose';

const bookingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
    },
    tripId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Trip"
    },
    seats: {
        type:[String]
    },
    status: {
        type: String,
        enum: ["CONFIRMED", "CANCELLED"],
        default: "CONFIRMED"
    }
}, {timestamps: true});

export const Booking = mongoose.model("Booking", bookingSchema);