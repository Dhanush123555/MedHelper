import { parseStringPromise } from 'xml2js';

const API_KEY = process.env.NCBI_API_KEY;
const BASE = 'https://eutils.ncbi.nlm.nih.gov/entrez/eutils';


function formatPubMedDate(date) {
  const yyyy = date.getFullYear();
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  const dd = String(date.getDate()).padStart(2, '0');
  return `${yyyy}/${mm}/${dd}`;
}

function extractArticleData(article) {
  const citation = article.MedlineCitation[0];
  const articleData = citation.Article[0];

  const pmid = citation.PMID[0]._;
  const title = articleData.ArticleTitle[0];

  const abstractTexts = articleData.Abstract?.[0]?.AbstractText || [];
  const abstract = abstractTexts
    .map(t => (typeof t === 'string' ? t : t._))
    .join(' ');

  const keywords = citation.KeywordList?.[0].Keyword.map(el=>el._);

  const articleIds = article.PubmedData?.[0]?.ArticleIdList?.[0]?.ArticleId || [];
  const doi = articleIds.find(id => id.$.IdType === 'doi')?._;

  const authors = articleData.AuthorList?.[0].Author.map((author) => author.ForeName + author.LastName);
  return { pmid, title, abstract, keywords, doi, authors};
}


export const fetchRecords = async (searchTerm, startDate = new Date(Date.now() - 86400000), endDate = new Date(), limit = 10) => {
    
    const search_url = `${BASE}/esearch.fcgi?db=pubmed&term=${encodeURIComponent(searchTerm)}&datetype=[edat]&mindate='${formatPubMedDate(startDate)}'&maxdate='${formatPubMedDate(endDate)}'&retmax=${limit}&retmode=json&api_key=${API_KEY}`;
    let res = await fetch(search_url);
    if(!res.ok) console.error("response not ok", error)
    const data = await res.json();
    const pmids = data.esearchresult.idlist;

    if(pmids.length === 0)  return [];

    const fetch_url = `${BASE}/efetch.fcgi?db=pubmed&id=${pmids.join(',')}&rettype=abstract&retmode=xml&api_key=${API_KEY}`;
    res = await fetch(fetch_url);
    const xml = await res.text();
    const parsed = await parseStringPromise(xml);
    return parsed.PubmedArticleSet.PubmedArticle.map(extractArticleData).filter(record => record.abstract && record.abstract.trim().length > 0);
}