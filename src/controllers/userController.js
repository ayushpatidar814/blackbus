import { OAuth2Client } from "google-auth-library";
import { AuditLog } from "../models/auditLogModel.js";
import { User } from "../models/userModel.js";
import generateToken from "../utils/generateToken.js";
import bcrypt from 'bcrypt';

const client = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if(!name || !email || !password){
            return res.json({success: false, message: "Name, Email & Password required"})
        }

        let existingUser = await User.findOne({email});
        
        if(existingUser){
            return res.json({success: false, message: "User already exist"});
        }

        const salt = await bcrypt.genSalt(8);
        const hashedPassword = await bcrypt.hash(password, salt);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            provider: "LOCAL",
        })

        const token = generateToken(user);

        await AuditLog.create({
            userId: user._id,
            role: user.role,
            action: "REGISTER",
            entity: "USER",
            entityId: user._id
        })

        res.json({success: true, data: user, token, message: "Registration successful"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if(!email || !password){
            return res.json({success: false, message: "Invalid data"})
        }
        
        let user = await User.findOne({email}).select("+password");
        
        if(!user){
            return res.json({success: false, message: "User not found"})
        };

        const isMatch = await bcrypt.compare(password, user.password);

        if(!isMatch){
            return res.json({success: false, message: "Invalid Credentials"})
        }

        const token = generateToken(user);

        await AuditLog.create({
            userId: user._id,
            role: user.role,
            action: "LOGIN",
            entity: "USER",
            entityId: user._id
        })

        res.json({success: true, data: user, token, message: "Login successful"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

const googleLogin = async (req, res) => {
    try {
        const { idToken } = req.body;

        if(!idToken){
            return res.json({success: false, message: "Id token required"})
        }

        const ticket = await client.verifyIdToken({
            idToken,
            audience: process.env.GOOGLE_CLIENT_ID
        })

        const payload = ticket.getPayload();

        const { sub, email, name } = payload;

        if(!email){
            return res.json({success: false, message: "Invalid google account"})
        }

        let user = await User.findOne({ email });

        if(!user){
            user = await User.create({
                name,
                email,
                provider: "GOOGLE",
                providerId: sub
            })
        }

        const token = generateToken(user);

        await AuditLog.create({
            userId: user._id,
            role: user.role,
            action: "LOGIN",
            entity: "USER",
            entityId: user._id
        })

        res.json({success: true, data: {user, token}, message: "Google auth successful"})

    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

export { registerUser, loginUser, googleLogin };
