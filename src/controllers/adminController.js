import { AuditLog } from "../models/auditLogModel.js";
import { Bus } from "../models/busModel.js";
import { BusRoute } from "../models/busRouteModel.js";
import { Trip } from "../models/tripModel.js";
import syncToElastic from "../utils/elasticSearch.js";

const addBus = async (req, res) => {
    try {
        const { busName, busNumber, totalSeats } = req.body;

        if(!busName || !busNumber || !totalSeats){
            return res.json({success: false, message: "All fields are required"})
        }

        if(totalSeats <= 0){
            return res.json({success: false, message: "Seats must be greater than zero"})
        }

        const existingBus = await Bus.findOne({ busNumber });

        if(existingBus){
            return res.json({success: false, message: "Bus already exist"})
        }

        const bus = await Bus.create({
            busName,
            busNumber,
            totalSeats
        })

        await AuditLog.create({
            userId: req.user._id,
            role: req.user.role,
            action: "ADD_BUS",
            entity: "BUS",
            entityId: bus._id
        })

        res.json({success: true, data: bus});

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

const createRoute = async (req, res) => {
    try {
        const { source, destination, stops } = req.body;

        if(!source || !destination){
            return res.json({success: false, message: "Source and destination required"})
        }

        if(source === destination){
            return res.json({success: false, message: "Source and destination must not be same"})
        }
        
        const uniqueStops = [...new Set(stops || [])];

        const existingRoute = await BusRoute.findOne({ source, destination });

        if(existingRoute){
            return res.json({success: false, message: "Route already exist"})
        }

        const route = await BusRoute.create({
            source,
            destination,
            stops: uniqueStops
        })

        try {
            await syncToElastic("ROUTE", route);
        } catch (error) {
            console.log("Elastic sync failed:", error.message);
        }

        await AuditLog.create({
            userId: req.user._id,
            role: req.user.role,
            action: "CREATE_ROUTE",
            entity: "ROUTE",
            entityId: route._id
        })

        res.json({success: true, data: route, message: "Route created"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

const addStops = async (req, res) => {
    try {
        const { id } = req.params;
        const { stop } = req.body;

        if(!stop){
            return res.json({success: false, message: "Valid Stop is required"})
        }

        const route = await BusRoute.findById(id);

        if(!route){
            return res.json({success: false, message: "Route not found"})
        }

        if([route.source, route.destination].includes(stop)){
            return res.json({success: false, message: "Stop are already part of route"})
        }

        if(route.stops.includes(stop)){
            return res.json({success: false, message: "Stop already exist"})
        }

        route.stops.push(stop);
        await route.save();

        res.json({success: true, data: route, message: "Stops added successfully"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

const createTrip = async (req, res) => {
    try {
        const { busId, routeId, departureTime, fare } = req.body;
        
        if(!busId || !routeId || !departureTime || fare == null){
            return res.json({success: false, message: "All fields are required"})
        }

        if(fare <= 0){
            return res.json({success: false, message: "Fare must be greater than zero"})
        }

        //Bus & Routes
        const[bus, route] = await Promise.all([
            Bus.findById(busId),
            BusRoute.findById(routeId)
        ]);

        if(!bus) return res.json({success: false, message: "Bus not found"});
        if(!route) return res.json({success: false, message: "Route not found"});

        const existingTrip = await Trip.findOne({
            busId,
            routeId,
            departureTime
        })

        if(existingTrip){
            return res.json({success: false, message: "Trip already exist"})
        }

        //Generate seats
        const seats = Array.from({ length: bus.totalSeats }, (_, i) => ({
            seatNumber: `S${i + 1}`,
            isBooked: false
        }))

        const trip = await Trip.create({
            busId,
            routeId,
            departureTime,
            fare,
            seats
        })

        try {
            await syncToElastic("TRIP", trip);
        } catch (error) {
            console.log("Elastic sync failed:", error.message);
        }

        await AuditLog.create({
            userId: req.user._id,
            role: req.user.role,
            action: "CREATE_TRIP",
            entity: "TRIP",
            entityId: trip._id
        })

        return res.json({success: true, data: trip, message: "Trip created"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

export { addBus, createRoute, addStops, createTrip };
