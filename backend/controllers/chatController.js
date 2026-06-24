import { hybridSearch, processAbstract } from "../utils/chunkUtils.js";
import { fetchRecords } from "../utils/fetchPubmed.js";
import { getKeywords } from "../agents/KeywordAgent.js";
import { queryLLM } from "../agents/MainAgent.js";

//POST /api/chat/user_id
export const newMessage = async (req, res) => {
    // const user_id = req.params['user_id'];
    const { query } = req.body;

    const keywords = await getKeywords(query);
    const papers = await fetchRecords(keywords.join(" "));

    const inserted = await Promise.all(papers.map(processAbstract))
    const chunks = await hybridSearch(query)
    const response = await queryLLM(chunks, query)
    console.log()
    res.send({response: response})
}