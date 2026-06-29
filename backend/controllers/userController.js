import Conversation from "../models/Conversation.js";

// GET /api/allchats/
export const getAllChats = async (req, res) => {
    try{
        const { userId } = req.session
        const results = (await Conversation.find({userId})).map((el=>{return {chatId: el._id, title: el.title}}))
        return res.json({chats: results})
    } catch (error){
        return res.status(500).json({error: "Cannot fetch chats from database"})
    }
}