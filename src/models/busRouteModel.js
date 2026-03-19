import mongoose from 'mongoose';

const busRouteSchema = new mongoose.Schema({
    source: {
        type: String,
        required: true,
        index: true
    },
    destination: {
        type: String,
        required: true,
        index: true
    },
    stops: {
        type: [String],
    }
}, {timestamps: true});

export const BusRoute = mongoose.model("BusRoute", busRouteSchema); 