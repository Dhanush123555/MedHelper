import MessageChunk from "../models/MessageChunk.js";
import { getEmbedding } from "./DocChunkUtils.js"
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

async function MessageSplitter(text){
    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 700, chunkOverlap: 100 })
    return splitter.splitText(text)
}
export async function vectorSearch(query, chatId, limit=2) {
    const queryEmbedding = await getEmbedding(query, 'search_query')
    const results = await MessageChunk.aggregate([{
            $vectorSearch: {
                index: 'message_vector_index',
                path: 'embedding',
                queryVector: queryEmbedding,
                filter: { chatId: { $eq: chatId}},
                numCandidates: 20,
                limit: limit
        }},
        {  $project: {text: 1, role: 1}  }
    ])

    return results;
}

export const ingestMessage = async (message) => {
    try { 
        const dup = await MessageChunk.findOne({messageId: message._id})
        if(dup){
            return  //Message already processed
        }

        const meta = {chatId: message.chatId, userId: message.userId, messageId: message._id, role: message.role}

        const texts = await MessageSplitter(message.content)

        // Insert all records into database
        const chunks = await Promise.all(texts.map(async (chunk) => {
            const embedding = await getEmbedding(chunk)
            const doc = new MessageChunk({
                text: chunk,
                embedding: embedding,
                ...meta
            })
            return doc
        }))
        return MessageChunk.insertMany(chunks)
    } catch (error){
        console.error("Error while chunking messages", error)
    }
}