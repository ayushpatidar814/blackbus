import jwt from 'jsonwebtoken';
import { User } from '../models/userModel.js';

const protect = async (req, res, next) => {
    try {
        let token;

        if(req.headers.authorization?.startsWith("Bearer")){
            token = req.headers.authorization.split(" ")[1]
        }

        if(!token){
            return res.json({success: false, message: "Unauthorized request"})
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await User.findById(decoded.id);

        if(!user){
            return res.json({success: false, message: "User not found"})
        }

        req.user = user;
 
        next();
    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

export default protect;