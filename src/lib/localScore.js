
// Local scoring module - replaces Supabase function.
// Saves scores locally: in browser localStorage or server-side file ./data/db.json
import fs from "fs";
import path from "path";

function normalizeText(s){
  return (s||"").toLowerCase().replace(/[^\w\s]/g," ");
}
function countWords(s){
  return normalizeText(s).trim().split(/\s+/).filter(Boolean).length;
}
function findKeywords(transcript, keywords){
  const t = normalizeText(transcript);
  const found = [];
  for(const k of keywords){
    const key = k.toLowerCase();
    if(t.includes(key)) found.push(k);
  }
  return found;
}
function calculateKeywordScore(foundCount, totalKeywords){
  if(totalKeywords<=0) return 0;
  return Math.min(1, foundCount / totalKeywords);
}
function calculateSemanticScore(transcript, description){
  // simple overlap ratio between words in description and transcript
  const tWords = new Set(normalizeText(transcript).split(/\s+/).filter(Boolean));
  const dWords = new Set(normalizeText(description).split(/\s+/).filter(Boolean));
  if(dWords.size===0) return 0;
  let common = 0;
  for(const w of dWords) if(tWords.has(w)) common++;
  return Math.min(1, common / dWords.size);
}
function calculateWordCountScore(words, minWords, maxWords){
  if(!minWords && !maxWords) return 1;
  if(minWords && words < minWords) return words / minWords;
  if(maxWords && words > maxWords) return Math.max(0, 1 - ((words - maxWords) / Math.max(1, maxWords)));
  return 1;
}
function generateFeedback(name, keywordsFound, totalKeywords, semanticScore, words, minWords, maxWords){
  const parts = [];
  if(keywordsFound.length===0) parts.push("No keywords detected for " + name + ".");
  else parts.push(`Keywords found (${keywordsFound.length}/${totalKeywords}): ${keywordsFound.join(", ")}`);
  if(semanticScore < 0.2) parts.push("The content does not seem aligned with the criterion description.");
  if(minWords && words < minWords) parts.push(`Too short (${words} words); recommend at least ${minWords}.`);
  if(maxWords && words > maxWords) parts.push(`Long response (${words} words); keep it under ${maxWords}.`);
  return parts.join(" ");
}

function readLocalDB(){
  // server-side file path ./data/db.json relative to project root
  try{
    const p = path.resolve(process.cwd(), "data", "db.json");
    if(fs.existsSync(p)){
      const raw = fs.readFileSync(p, "utf8");
      return JSON.parse(raw || "{}");
    }
    return {};
  }catch(e){
    return {};
  }
}
function writeLocalDB(obj){
  try{
    const dir = path.resolve(process.cwd(), "data");
    if(!fs.existsSync(dir)) fs.mkdirSync(dir,{recursive:true});
    const p = path.resolve(dir,"db.json");
    fs.writeFileSync(p, JSON.stringify(obj, null, 2), "utf8");
  }catch(e){
    console.error("Failed to write local DB", e);
  }
}

export async function scoreTranscript(transcript, opts = { save: true }){
  // load rubric from bundled JSON file
  let rubric;
  try{
    // attempt to load from src/data/rubric.json (bundled)
    rubric = (await import("../data/rubric.json", {assert:{type:"json"}})).default || (await import("../data/rubric.json")).default;
  }catch(e){
    // fallback to require
    try{ rubric = JSON.parse(fs.readFileSync(path.resolve(process.cwd(),"src","data","rubric.json"),"utf8")); }catch(err){ rubric = []; }
  }
  const results = [];
  const wordCount = countWords(transcript);
  let overallWeighted = 0;
  for(const c of rubric){
    const keywordsFound = findKeywords(transcript, c.keywords || []);
    const keywordScore = calculateKeywordScore(keywordsFound.length, (c.keywords || []).length);
    const semanticScore = calculateSemanticScore(transcript, c.description || "");
    const wordCountScore = calculateWordCountScore(wordCount, c.min_words, c.max_words);
    const combined = (keywordScore * 0.5) + (semanticScore * 0.3) + (wordCountScore * 0.2);
    const normalized = Math.min(Math.max(combined * 100, 0), 100);
    const weighted = normalized * (c.weight || 0);
    const feedback = generateFeedback(c.criterion_name, keywordsFound, (c.keywords||[]).length, semanticScore, wordCount, c.min_words, c.max_words);
    results.push({
      criterion_name: c.criterion_name,
      score: Math.round(normalized*10)/10,
      weight: c.weight,
      weighted_score: Math.round(weighted*10)/10,
      keywords_found: keywordsFound,
      keyword_score: Math.round(keywordScore*100)/100,
      semantic_score: Math.round(semanticScore*100)/100,
      word_count_score: Math.round(wordCountScore*100)/100,
      feedback
    });
    overallWeighted += weighted;
  }
  const overallScore = Math.round((overallWeighted / (rubric.reduce((s,r)=>s+(r.weight||0),0) || 1)) * 10)/10;
  const resultObj = {
    overall_score: overallScore,
    word_count: wordCount,
    criteria_results: results,
    timestamp: new Date().toISOString(),
    transcript_text: transcript
  };
  if(opts.save){
    // save locally: browser localStorage if available, else filesystem ./data/db.json
    try{
      if(typeof window !== "undefined" && window?.localStorage){
        const raw = window.localStorage.getItem("transcript_scores") || "[]";
        const arr = JSON.parse(raw);
        arr.push(resultObj);
        window.localStorage.setItem("transcript_scores", JSON.stringify(arr));
      }else{
        const db = readLocalDB();
        db.transcript_scores = db.transcript_scores || [];
        db.transcript_scores.push(resultObj);
        writeLocalDB(db);
      }
    }catch(e){
      console.error("Failed to persist score locally", e);
    }
  }
  return resultObj;
}
