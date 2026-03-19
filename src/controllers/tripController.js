import { BusRoute } from "../models/busRouteModel.js";
import { Trip } from "../models/tripModel.js";

const searchTrip = async (req, res) => {
    try {
        const { source, destination, date } = req.body;

        if(!source || !destination){
            return res.json({success: false, message: "Source and destination are required"})
        }
        
        if(source === destination){
            return res.json({success: false, message: "Source and destination must be diffrent"})
        }

        const routes = await BusRoute.find({
            source,
            destination
        })

        if(!routes.length){
            return res.json({success: false, message: "No routes found"})
        }

        const routeIds = routes.map(route => route._id);

        const start = new Date(date);
        start.setHours(0, 0, 0, 0);

        const end = new Date(date);
        end.setHours(23, 59, 59, 999);
        
        const trips = await Trip.find({ 
            routeId: { $in: routeIds},
            departureTime: { $gte: start, $lte: end }
        })
        .populate("busId routeId")
        .sort({departureTime: 1});

        if(!trips.length){
            return res.json({success: false, message: "No trips available"})
        }

        res.json({success: true, data: {count: trips.length, trips}, message: "Trips fetched"})
    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message})
    }
}

const getSeats = async (req, res) => {
    try {
        const { tripId } = req.params;

        if(!tripId){
            return res.json({success: false, message: "Trip id is required"})
        }
        
        const trip = await Trip.findById(tripId);
        
        if(!trip){
            return res.json({success: false, message: "Trip not found"})
        }
        
        const seats = trip.seats.map(seat => ({
            seatNumber: seat.seatNumber,
            isBooked: seat.isBooked
        }))

        res.json({
            success: true, 
            data: {
                totalSeats: seats.length, 
                availableSeats: seats.filter(seat => !seat.isBooked).length, 
                seats
            }, 
            message: "Seats fetched"
            })

    } catch (error) {
        console.log(error);
        res.json({success: false, message: error.message})
    }
}

export { searchTrip, getSeats };