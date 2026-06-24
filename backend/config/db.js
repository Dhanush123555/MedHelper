import mongoose from "mongoose";
import DocumentChunk from "../models/DocumentChunk.js";

DocumentChunk.ensureVectorIndex = async function () {
  const collection = mongoose.connection.collection('documentchunks');
  const existing = await collection.listSearchIndexes().toArray();

  if (!existing.some(idx => idx.name === 'chunk_vector_index')) {
    await collection.createSearchIndex({
      name: 'chunk_vector_index',
      type: 'vectorSearch',
      definition: {
        fields: [
          { type: 'vector', path: 'embedding', numDimensions: 768, similarity: 'cosine' },
          { type: 'filter', path: 'sourceMeta.status' }
        ]
      }
    });
    console.log('Created chunk_vector_index');
 }

    if (!existing.some(idx => idx.name === 'chunk_text_index')) {
    await collection.createSearchIndex({
      name: 'chunk_text_index',
      definition: {
        mappings: {
            dynamic: false,
            fields: {
                text: { type: 'string' }
            }
        }
      }
    });

    console.log('Created chunk_text_index');    
  }
};

const connectDB = async () => {
    try{
        mongoose.connection.on('connected', () => console.log("Database connected"))
        await mongoose.connect(process.env.MONGODB_URI)

        await DocumentChunk.ensureVectorIndex()
    } catch(error) {
        console.error(`Some error ocurred\n Error:\n `, error.message)
    }
}

export default connectDB;