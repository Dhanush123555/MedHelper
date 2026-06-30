import { hybridSearch, processAbstract } from "../utils/DocChunkUtils.js";
import { fetchRecords } from "../utils/fetchPubmed.js";
import { getKeywords } from "../agents/KeywordAgent.js";
import { queryLLM } from "../agents/MainAgent.js";
import Conversation from "../models/Conversation.js"
import Message from "../models/Message.js"
import MessageChunk from "../models/MessageChunk.js";
import { configDotenv } from "dotenv";
import { ingestMessage, vectorSearch } from "../utils/MessageChunkUtils.js";


//POST /api/chat/:chatId
export const newMessage = async (req, res) => {
    const {userId} = req.session;
    const {chatId} = req.params;
    const { query } = req.body;

    if (!query || typeof query !== 'string' || !query.trim()) {
        return res.status(400).json({error: "Query is required"})
    }
    if (!userId) return res.status(401).json({error: "Not authenticated"})

    try {
        const msg = await Message.insertOne({ chatId, userId, role: "user", content: query })
        const messageChunks = await vectorSearch(query, chatId)

        const keywords = await getKeywords(query)
        const chunks = await hybridSearch(query)
        const response = await queryLLM(chunks, messageChunks, query)

        const reply = await Message.insertOne({ chatId, userId, role: "assistant", content: response })

        await ingestMessage(msg)
        await ingestMessage(reply)

        const convo = await Conversation.findById(chatId)
        if (!convo) {
            return res.status(404).json({error: "Conversation not found"})
        }

        if (convo.title.length === 0) {
            await Conversation.findByIdAndUpdate(chatId, {
                title: `${keywords[0]} ${keywords?.[1] ?? ""}`.trim()
            })
        }

        return res.send({response, title: convo.title})
    } catch (error) {
        console.log("Error while processing the query", error)
        return res.status(500).json({error: "Could not process your query"})
    }
}

// Post /api/chat/new
export const newChat = async (req, res) => {
    const {userId} = req.session
    const { query } = req.body

    try {
        const keywords = await getKeywords(query);
        const convo = await Conversation.insertOne({
            userId,
            title: (keywords && keywords.length > 0) ? keywords.slice(0, 2).join(" ") : "Research Query"
        })

        const msg = await Message.insertOne({
            chatId: convo._id,
            userId,
            role: "user",
            content: query,
        })

        const chunks = await hybridSearch(query, 5)
        const response = await queryLLM(chunks, [], query)

        const reply = await Message.insertOne({
            chatId: convo._id,
            userId,
            role: "assistant",
            content: response,
        })

        await ingestMessage(reply)
        await ingestMessage(msg)

        return res.json({response, chatId: convo._id})
    } catch (error) {
        console.error("New chat creation failed:", error)
        return res.status(500).json({error: "New chat creation failed"})
    }
}

//Get /api/chat/:chatId
export const getMessages = async (req, res) => {
    const {chatId} = req.params

    try {
        const convo = await Conversation.findById(chatId)
        if (!convo) {
            return res.status(404).json({error: "Chat not found"})
        }

        const messages = (await Message.find({chatId}).sort({timestamp: -1}).limit(20)).map(el=>{return {role:el.role, content:el.content, retrievedContext: el.retrievedContext}})
        if(!messages.length)    return res.json({messages: []})
        
        return res.json({messages, title: convo.title})

    } catch (error) {
        console.log(error.message)
        return res.status(500).json({error: "Could not fetch messages"})
    }
}

//Delete /api/chat/:chatId
export const deleteChat = async (req, res) => {
    const { chatId } = req.params

    try{
        try {
            await Message.deleteMany({chatId})
        } catch {
            return res.status(500).json({error: "Failed to delete messages"})
        }

        try {
            await MessageChunk.deleteMany({chatId})
        }   catch(error) {
            console.log("failed to delete chunks", error)
            return res.status(500).json({error: "Failed to delete Message Chunks"})
        }

        await Conversation.findByIdAndDelete(chatId)
        return res.json({success: true})

    } catch (error) {
        console.log("Failed to delete chat", error)
        return res.status(500).json({error: "Failed to delete chat"})
    }
}