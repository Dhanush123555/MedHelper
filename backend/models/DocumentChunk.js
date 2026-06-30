import mongoose from "mongoose";
const { Schema } = mongoose;

const documentChunkSchema = new Schema({
  text: { type: String, required: true },
  embedding: { type: [Number], required: true },

  
  title: String,
  pmid: {type: String, index: true},
  keywords: [String]
}, { timestamps: true });

const DocumentChunk = mongoose.models.DocumentChunk || mongoose.model("DocumentChunk", documentChunkSchema)

DocumentChunk.ensureVectorIndex = async function () {
  const collection = mongoose.connection.collection('documentchunks');
  const existing = await collection.listSearchIndexes().toArray();

  if (!existing.some(idx => idx.name === 'chunk_vector_index')) {
    await collection.createSearchIndex({
      name: 'chunk_vector_index',
      type: 'vectorSearch',
      definition: {
        fields: [
          { type: 'vector', path: 'embedding', numDimensions: 768, similarity: 'cosine' }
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

export default DocumentChunk;