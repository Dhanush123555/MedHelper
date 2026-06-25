import { hybridSearch, processAbstract } from "../utils/chunkUtils.js";
import { fetchRecords } from "../utils/fetchPubmed.js";
import { getKeywords } from "../agents/KeywordAgent.js";
import { queryLLM } from "../agents/MainAgent.js";
import Conversation from "../models/Conversation.js"
import Message from "../models/Message.js"


//POST /api/chat/:chatId
export const newMessage = async (req, res) => {
    const {userId} = req.session;
    const {chatId} = req.params;
    const { query } = req.body;

    await Message.insertOne({
        chatId,
        userId,
        role: "user",
        content: query,
    })

    // const keywords = await getKeywords(query);
    // const papers = await fetchRecords(keywords.join(" "));

    // const inserted = await Promise.all(papers.map(processAbstract))
    // const chunks = await hybridSearch(query)
    // const response = await queryLLM(chunks, query)

    res.send({response: "Debuggin now..."})
}

// Get /api/chat
export const newChat = async (req, res) => {
    const {userId} = req.session
    try {
        const result = await Conversation.insertOne({
            userId,
            title: "A random title for now"
        })
        return res.json({chatId: result._id})
    } catch (error) {
        return res.status(500).json({error: "New chat creation failed"})
    }
}

//Get /api/chat/:chatId
export const getMessages = async (req, res) => {
    const {chatId} = req.params

    try {
        const messages = (await Message.find({chatId}).sort({timestamp: -1}).limit(20)).map(el=>{return {role:el.role, content:el.content, retrievedContext: el.retrievedContext}})
        if(!messages.length)    return res.json({messages: []})
        return res.json({messages})

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({error: "Could not fetch messages"})
    }
}