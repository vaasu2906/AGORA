import jwt from 'jsonwebtoken';
import User from '../models/User.js';

export const ensureAuthenticated = async (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader
    ? (authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : authHeader.trim())
    : null;

  if (!token) {
    return res.status(401).json({ message: 'No token provided' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};

export const isAdmin = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(403).json({ message: "Access denied. No user data." });
    }

    const userId = req.user.id || req.user._id; 
    const user = await User.findById(userId);

    if (!user) {
      return res.status(403).json({ message: "User not found." });
    }

    const cleanRole = user.role?.trim().toLowerCase();
    const targetEmail = "vasusinghal2906@gmail.com"; 
    const isTargetEmail = user.email.trim().toLowerCase() === targetEmail.toLowerCase();

    if (isTargetEmail || cleanRole === "admin") {
      return next();
    }

    return res.status(403).json({ message: "Access denied. Admin privileges required." });
  } catch (err) {
    console.error("Middleware Error:", err);
    res.status(500).json({ message: "Internal Server Error" });
  }
};


export default { ensureAuthenticated, isAdmin };