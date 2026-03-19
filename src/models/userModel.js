import mongoose, { mongo } from "mongoose";

const userSchema = new mongoose.Schema({
    name: {
        type: String,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password:{
        type: String,
        select: false
    },
    role: {
        type: String,
        enum: ["USER", "ADMIN"],
        default: "USER"
    },
    provider: {
        type: String,
        enum: ["GOOGLE", "FACEBOOK", "LOCAL"]
    },
    providerId: {
        type: String,
    }
}, {timestamps: true});

export const User = mongoose.model("User", userSchema);