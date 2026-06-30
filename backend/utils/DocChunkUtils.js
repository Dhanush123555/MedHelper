import { getKeywords } from "../agents/KeywordAgent.js";
import DocumentChunk from "../models/DocumentChunk.js";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";

export async function getEmbedding(text, taskType = 'search_document') {
  try{
    const response = await fetch('https://api-atlas.nomic.ai/v1/embedding/text', {
        method: 'POST',
        headers: {
        'Authorization': `Bearer ${process.env.NOMIC_API_KEY}`,
        'Content-Type': 'application/json'
        },
        body: JSON.stringify({
        model: 'nomic-embed-text-v1.5',
        texts: [text],
        task_type: taskType   // 'search_document' or 'search_query'
        })
    });

    if (!response.ok) {
        throw new Error(`HTTP Error: ${response.status}`);
    }

    const data = await response.json();
    return data.embeddings[0];
  } catch (error){
    console.error("Failed to get embeddings:", error)
  }
}

async function splitText(text){
    const splitter = new RecursiveCharacterTextSplitter({ chunkSize: 1000, chunkOverlap: 100 })
    return splitter.splitText(text)
}

export const processAbstract = async (record) => {
    const dup = await DocumentChunk.findOne({pmid: record.pmid})

    if(dup){
        await DocumentChunk.deleteMany({pmid: record.pmid})
        // Delete old records when new updated ones come in
    }
    

    const source = {title: record.title, pmid: record.pmid, keywords: record.keywords}

    // Split text into chunks
    const texts = await splitText(record.abstract)
    
    // Insert all records into database
    const docs = await Promise.all(texts.map(async (chunk) => {
        const embedding = await getEmbedding(chunk)
        const doc = new DocumentChunk({
            text: chunk,
            embedding: embedding,
            ...source
        })
        return doc
    }))
    return DocumentChunk.insertMany(docs)
}


export async function hybridSearch(query, limit = 10) {

  const keywords = await getKeywords(query)
  const queryEmbedding = await getEmbedding(query, 'search_query')
  const results = await DocumentChunk.aggregate([
    {
      $rankFusion: {
        input: {
          pipelines: {
            vectorPipeline: [
              {
                $vectorSearch: {
                  index: 'chunk_vector_index',
                  path: 'embedding',
                  queryVector: queryEmbedding,
                  numCandidates: 100,
                  limit: 20
                }
              }
            ],
            keywordPipeline: [
              {
                $search: {
                  index: 'chunk_text_index',
                  text: {
                    query: keywords.length ? keywords.join(" ") : "medicine",
                    path: 'text'
                  }
                }
              },
              { $limit: 20 }
            ]
          }
        },
        combination: {
          weights: {
            vectorPipeline: 0.7,    // weight semantic similarity higher
            keywordPipeline: 0.3    // weight exact keyword match lower
          }
        },
        scoreDetails: true
      }
    },
    { $limit: limit },
    { $project: { text: 1, pmid: 1, title: 1, score: { $meta: 'scoreDetails' } } }
  ]);

  return results;
}