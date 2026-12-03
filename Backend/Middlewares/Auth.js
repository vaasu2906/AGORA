// Backend/Middlewares/Auth.js
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const ensureAuthenticated = async (req, res, next) => {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];
    if (!token) return res.status(403).json({ message: 'No token provided' });

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded; 
        next();
    } catch (err) {
        return res.status(403).json({ message: 'Invalid Token' });
    }
};

export const isAdmin = async (req, res, next) => {
    try {
        const userId = req.user.id || req.user._id; 
        const user = await User.findById(userId);

        if (!user) {
            console.log("❌ DB LOOKUP FAIL: No user found for this ID");
            return res.status(403).json({ message: "Failed: Admin only!" });
        }

        // DEBUG LOGS - LOOK AT YOUR VS CODE TERMINAL
        console.log("-----------------------------------------");
        console.log(`Checking User: ${user.email}`);
        console.log(`Role in DB: "${user.role}" (Length: ${user.role.length})`);
        
        const targetEmail = "vasusinghal2906@gmail.com";
        const isTargetEmail = user.email.trim().toLowerCase() === targetEmail.toLowerCase();
        
        // This check bypasses the role field entirely if the email matches
        if (isTargetEmail) {
            console.log("✅ MATCH FOUND: This is Vasu. Access Granted.");
            return next();
        }

        console.log("⛔ DENIED: Email does not match target.");
        return res.status(403).json({ message: "Failed: Admin only!" });

    } catch (err) {
        console.error("Middleware Error:", err);
        res.status(500).json({ message: "Internal Server Error" });
    }
};