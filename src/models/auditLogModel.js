import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    role: {
        type: String,
        enum: ["USER", "ADMIN"],
        required: true
    },
    action: {
        type: String,
        required: true,
        enum: ["CREATE_BOOKING", "CANCEL_BOOKING", "ADD_BUS", "CREATE_ROUTE", "CREATE_TRIP", "LOGIN", "REGISTER"]
    },
    entity: {
        type: String,
        required: true,
        enum: ["BOOKING", "BUS", "ROUTE", "TRIP", "USER"]
    },
    entityId: {
        type: mongoose.Schema.Types.ObjectId
    }
}, {timestamps: true});

export const AuditLog = mongoose.model("AuditLog", auditLogSchema);