import * as z from "zod";
import { Groq } from 'groq-sdk';

const KEYWORD_EXTRACTION_PROMPT = `
You are a keyword extraction system for a medical literature search engine. 
Your job is to extract precise search terms from a user's natural language question, 
to be used in a full-text keyword search alongside semantic vector search.

OUTPUT FORMAT (strict JSON only):
{
  "keywords": ["term1", "term2", ...]
}

EXTRACT:
- Drug names (generic and brand names, e.g. "metformin", "Ozempic")
- Disease/condition names (e.g. "type 2 diabetes", "atrial fibrillation")
- Medical procedures and tests (e.g. "MRI", "coronary angiography")
- Gene, protein, and biomarker names (e.g. "BRCA1", "HbA1c")
- Dosages, units, and specific numeric values if mentioned (e.g. "500mg", "Phase III")
- Acronyms and abbreviations (e.g. "RCT", "COPD", "NSAID")
- Study types if mentioned (e.g. "meta-analysis", "randomized controlled trial")

DO NOT EXTRACT:
- Generic question words (what, how, why, does, is)
- Vague conceptual phrases that vector search already handles well 
  (e.g. "effects of", "relationship between", "is it safe")
- Stop words or filler

RULES:
- Return only terms that would meaningfully narrow a keyword search — exact strings 
  likely to appear verbatim in a medical paper.
- Preserve exact spelling/casing for drug names, gene names, and acronyms (case 
  sensitivity can matter for some abbreviations).
- If the query contains no extractable medical keywords, return an empty array.
- Do not infer or add terms not present or clearly implied in the query 
  (e.g. don't expand "heart attack" to "myocardial infarction" — that's the vector 
  search's job, not yours).
- Return ONLY valid JSON, no preamble, no explanation, no markdown formatting, No boilerplate language.

OUTPUT FORMAT (strict JSON only):
{
  "keywords": ["term1", "term2", ...]
}
`

const keywordResponseSchema = z.object({
    keywords: z.array(z.string())
})

const groq = new Groq();


export const getKeywords = async (query) => {
const response = await groq.chat.completions.create({
  "messages": [
    {
        "role": "system",
        "content": KEYWORD_EXTRACTION_PROMPT
    },
    {
      "role": "user",
      "content": query
    }
  ],
  "model": "llama-3.3-70b-versatile",
  "temperature": 1,
  "max_completion_tokens": 200,
  "stream": false
});

  const rawText = response.choices[0].message.content;
  // Strip markdown code fences if present (```json ... ``` or ``` ... ```)
  const cleaned = rawText
    .trim()
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  let parsed;
  try {
    parsed = keywordResponseSchema.parse(JSON.parse(cleaned));
  } catch (err) {
    console.error("Failed to parse keyword response:", rawText);
    throw err;
  }

  return parsed.keywords;
}
