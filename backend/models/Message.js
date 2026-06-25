import mongoose from "mongoose";
const { Schema } = mongoose;

const messageSchema = new Schema({
    chatId: {
        type: Schema.Types.ObjectId,
        ref: 'Conversation',
        required: true,
        index: true
    },
    userId: {
        type: Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    role: {
        type: String,
        enum: ['user', 'assistant', 'system'],
        required: true
    },
    content: {type: String, required: true},
    retrievedContext: [{
        chunkId: { type: Schema.Types.ObjectId, ref: 'DocumentChunk'},
        score: Number,
        text: String
    }]
}, {timestamps: true})

const Message = mongoose.models.Message || mongoose.model("Message", messageSchema)

export default Message;