import bcrypt from 'bcrypt';
import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import Blog from '../models/Blog.js'; // 1. Fixed import name to 'Blog'

export const signup = async (req, res) => {
    try {
        const { username, email, password } = req.body;
        
        if (!username || !email || !password)
            return res.status(400).json({ message: "All fields required" });

        const existingUser = await User.findOne({ email });
        if (existingUser)
            return res.status(400).json({ message: "Email already exists" });

        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Automatic Admin assignment
        const role = email === "vasusinghal2906@gmail.com" ? "admin" : "user";
        
        const user = new User({ 
            username, 
            email, 
            password: hashedPassword, 
            role 
        });
        
        await user.save();

        res.status(201).json({ 
            success: true,
            message: `User registered successfully as ${role}` 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error during registration" });
    }
};

// LOGIN
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if (!email || !password)
            return res.status(400).json({ message: "All fields required" });

        const user = await User.findOne({ email });
        if (!user) return res.status(401).json({ message: "User not found" });

        const match = await bcrypt.compare(password, user.password);
        if (!match) return res.status(401).json({ message: "Invalid credentials" });

        const token = jwt.sign(
            {
                id: user._id,
                role: user.role, 
            },
            process.env.JWT_SECRET,
            { expiresIn: "24h" }
        );

        res.status(200).json({ 
            success: true,
            message: "Welcome back to AGORA",
            token,
            user: {
                id: user._id,
                username: user.username,
                email: user.email,
                role: user.role
            } 
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ message: "Server error during login" });
    }
};

// GET STATS
export const getStats = async (req, res) => {
    try {
        // 2. Ensuring Both match the 'Blog' import above
        const [userCount, blogCount] = await Promise.all([
            User.countDocuments(),
            Blog.countDocuments(), 
        ]);
        
        res.status(200).json({
            success: true,
            totalUsers: userCount,
            totalBlogs: blogCount,
            totalEvents: 4, 
        });
    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).json({ message: "Database Error" });
    }
};