import mongoose from "mongoose"
const {Schema} = mongoose

const messageChunkSchema = new Schema({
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
    messageId: {
        type: Schema.Types.ObjectId,
        ref: 'Message',
        required: true,
        index: true
    },
    role: {
        type: String,
        enum: ['user', 'assistant', 'system'],
        required: true
    },
    text: {type: String, required: true},
    embedding: {type: [Number], required: true}
})

const MessageChunk = mongoose.models.MessageChunk || mongoose.model("MessageChunk", messageChunkSchema)

MessageChunk.ensureVectorIndex = async () => {
    const collection = mongoose.connection.collection('messagechunks');
      const existing = await collection.listSearchIndexes().toArray();
    
      if (!existing.some(idx => idx.name === 'message_vector_index')) {
        await collection.createSearchIndex({
          name: 'message_vector_index',
          type: 'vectorSearch',
          definition: {
            fields: [
              { type: 'vector', path: 'embedding', numDimensions: 768, similarity: 'cosine' },
              { type: 'filter', path: 'chatId' }
            ]
          }
        });
        console.log('Created message_vector_index');
     }
}

export default MessageChunk