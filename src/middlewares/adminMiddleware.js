const adminAuth = async (req, res, next) => {
    try {
        if(!req.user || req.user.role !== "ADMIN"){
            return res.json({success: false, message: "Admin access required"})
        }

        next();
    } catch (error) {
        console.log(error)
        res.json({success: false, message: error.message})
    }
}

export default adminAuth;