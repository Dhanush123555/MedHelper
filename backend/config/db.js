import mongoose from "mongoose";
import DocumentChunk from "../models/DocumentChunk.js";
import MessageChunk from "../models/MessageChunk.js";



const connectDB = async () => {
    try{
        mongoose.connection.on('connected', () => console.log("Database connected"))
        await mongoose.connect(process.env.MONGODB_URI)

        await DocumentChunk.ensureVectorIndex()
        await MessageChunk.ensureVectorIndex()
    } catch(error) {
        console.error(`Some error ocurred\n Error:\n `, error.message)
    }
}

export default connectDB;