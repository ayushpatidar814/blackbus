import mongoose from 'mongoose';

const busSchema = new mongoose.Schema({
    busName: {
        type: String,
    },
    busNumber: {
        type: String,
        required: true,
        unique: true
    },
    totalSeats: {
        type: Number,
        required: true
    }
}, {timeStamps: true});

export const Bus = mongoose.model("Bus", busSchema);