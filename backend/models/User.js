import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
    email: {type: String, required: true, unique: true, index: true},
    password: {type: String, required: true},
    specialty: [String]
}, {timestamps: true})

const User = mongoose.models.User || mongoose.model("User", userSchema)

export default User;