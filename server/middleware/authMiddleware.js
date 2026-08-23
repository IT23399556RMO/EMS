import jwt from 'jsonwebtoken'
import User from '../models/User.js'

const verifyUser = async(req,res,next) => {
    try {
        const authHeader = req.headers.authorization
        if (!authHeader) {
            return res.status(401).json({success:false,error:"Authorization header missing"})
        }

        const parts = authHeader.split(' ')
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({success:false,error:"Invalid authorization format"})
        }

        const token = parts[1]
        let decoded
        try {
            decoded = jwt.verify(token, process.env.JWT_KEY)
        } catch(err) {
            return res.status(401).json({success:false,error:"Token not valid"})
        }

        const user = await User.findById(decoded._id).select('-password')
        if(!user){
            return res.status(404).json({success:false,error:"User not found"})
        }

        req.user = user
        next()
    } catch(error) {
        console.error("Auth middleware error:", error)
        return res.status(500).json({success:false,error:"Server side error"})
    }
}

export default verifyUser;