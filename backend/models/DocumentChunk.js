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

export default DocumentChunk;