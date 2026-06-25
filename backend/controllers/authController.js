import jwt from "jsonwebtoken"
import User from "../models/User.js"
import bcrypt from "bcrypt"


// Register new users
// POST /api/auth/register
export const register = async (req, res) => {
    try {
        const { email, password, specialty } = req.body

        if(!email || !password) return res.status(400).json({ error: "Email and Password are required"})
        
        const user = await User.findOne({email})
        if(user)    return res.status(400).json({ error: "User already exists."})

        const hashedPassword = await bcrypt.hash(password, 10)
        await User.insertOne({
            email,
            password: hashedPassword,
            specialty
        })
        
        return res.json({success: true})
    } catch (error) {
        console.error("Error while registering user", error)
        return res.status(500).json({error: "Failed to register user", text: error})
    }
}
// Login for users
// POST /api/auth/login
export const login = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        if(!email || !password){
            return res.status(400).json({error : "Email and Password is required."})
        }

        const user = await User.findOne({email})
        if(!user) {
            return res.status(401).json({error: "Invalid Username or Password"})
        }

        const isValid = await bcrypt.compare(password, user.password)
        if(!isValid){
            return res.status(401).json({error: "Invalid Username or Password"})
        }

        const payload = {
            userId: user._id.toString(),
            email: user.email,
            specialty: user.specialty
        }

        const token = jwt.sign(payload, process.env.JWT_SECRET_KEY, {expiresIn: "7d"})

        return res.json({user: payload, token})
    } catch (error) {
        console.error("Login Error: ", error)
        return res.status(500).json({error: "Login failed"})
    }
}

// Get Session
// GET /api/auth/session
export const session = (req, res) => {
    const session = req.session;
    return res.json({user: session})
}

// Change Password
// POST /api/auth/change-password
export const changePassword = async (req, res) => {
    try {
        const session = req.session;
        const { currentPassword, newPassword } = req.body;

        if(!currentPassword || !newPassword){
            return res.status(400).json({error: "Both Current password and New password is required"})
        }

        const user = await User.findById(session.userId)
        if(!user)   return res.status(404).json({error: "User not Found"})

        const isValid = await bcrypt.compare(currentPassword, user.password)
        if(!isValid)    return res.status(400).json({error: "Current Password is Incorrect"})

        const hashedPassword = await bcrypt.hash(newPassword, 10)
        await User.findByIdAndUpdate(session.userId, {password: hashedPassword})

        return res.json({ success: true })
    } catch (error) {
        return res.status(500).json({error: "Failed to change the password"})
    }
}