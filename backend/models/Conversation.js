import mongoose from "mongoose";
const { Schema } = mongoose;

const conversationSchema = new Schema({
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    title: String
}, {timestamps: true})

const Conversation = mongoose.models.Conversation || mongoose.model("Conversation", conversationSchema)

export default Conversation;