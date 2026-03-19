import mongoose from 'mongoose';

const tripSchema = new mongoose.Schema({
    busId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Bus"
    },
    routeId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "BusRoute"
    },
    departureTime: {
        type: Date
    },
    fare: {
        type: Number
    },
    seats: [
      {
        seatNumber: {
            type: String
        },
        isBooked: { 
            type: Boolean, 
            default: false 
        }
      }
    ]
}, {timestamps: true});

export const Trip = mongoose.model("Trip", tripSchema);