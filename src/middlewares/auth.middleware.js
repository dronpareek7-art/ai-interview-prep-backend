import jwt from "jsonwebtoken";
import blackListTokenModel from "../models/blackListToken.model.js";


export async function authUserMiddleware(req, res, next) {
    const token = req.cookies.token;

    if (!token) {
        return res.status(401).json({
            success: false,
            message: "Token not provided"
        })
    }
    const isTokenBlackListed = await blackListTokenModel.findOne({ token });
    
    if (isTokenBlackListed) {
        return res.status(401).json({
            success: false,
            message: "Invalid Token"
        })
    }
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next()
    }
    catch (error) {
        return res.status(401).json({
            message: "Invalid token"
        })
    }
}