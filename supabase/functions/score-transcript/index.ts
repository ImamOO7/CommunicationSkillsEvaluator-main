import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};

interface RubricCriterion {
  id: string;
  criterion_name: string;
  description: string;
  keywords: string[];
  weight: number;
  min_words?: number;
  max_words?: number;
}

interface CriterionResult {
  criterion_name: string;
  score: number;
  weight: number;
  weighted_score: number;
  keywords_found: string[];
  keyword_score: number;
  semantic_score: number;
  word_count_score: number;
  feedback: string;
}

function calculateCosineSimilarity(text1: string, text2: string): number {
  const words1 = text1.toLowerCase().split(/\s+/);
  const words2 = text2.toLowerCase().split(/\s+/);
  
  const allWords = Array.from(new Set([...words1, ...words2]));
  
  const vector1 = allWords.map(word => words1.filter(w => w === word).length);
  const vector2 = allWords.map(word => words2.filter(w => w === word).length);
  
  const dotProduct = vector1.reduce((sum, val, i) => sum + val * vector2[i], 0);
  const magnitude1 = Math.sqrt(vector1.reduce((sum, val) => sum + val * val, 0));
  const magnitude2 = Math.sqrt(vector2.reduce((sum, val) => sum + val * val, 0));
  
  if (magnitude1 === 0 || magnitude2 === 0) return 0;
  
  return dotProduct / (magnitude1 * magnitude2);
}

function countWords(text: string): number {
  return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}

function findKeywords(transcript: string, keywords: string[]): string[] {
  const lowerTranscript = transcript.toLowerCase();
  return keywords.filter(keyword => {
    const lowerKeyword = keyword.toLowerCase();
    return lowerTranscript.includes(lowerKeyword);
  });
}

function calculateKeywordScore(keywordsFound: number, totalKeywords: number): number {
  if (totalKeywords === 0) return 0.5;
  const ratio = keywordsFound / totalKeywords;
  return Math.min(ratio * 1.5, 1.0);
}

function calculateWordCountScore(wordCount: number, minWords?: number, maxWords?: number): number {
  if (!minWords && !maxWords) return 1.0;
  
  if (minWords && wordCount < minWords) {
    return Math.max(0.3, wordCount / minWords);
  }
  
  if (maxWords && wordCount > maxWords) {
    return Math.max(0.7, 1 - ((wordCount - maxWords) / maxWords) * 0.5);
  }
  
  return 1.0;
}

function generateFeedback(
  criterionName: string,
  keywordsFound: string[],
  totalKeywords: number,
  semanticScore: number,
  wordCount: number,
  minWords?: number,
  maxWords?: number
): string {
  const feedback: string[] = [];
  
  feedback.push(`Found ${keywordsFound.length}/${totalKeywords} relevant keywords: ${keywordsFound.join(', ') || 'none'}.`);
  feedback.push(`Semantic relevance: ${(semanticScore * 100).toFixed(0)}%.`);
  
  if (minWords && wordCount < minWords) {
    feedback.push(`Section is brief (${wordCount} words, recommended: ${minWords}+).`);
  } else if (maxWords && wordCount > maxWords) {
    feedback.push(`Section is detailed (${wordCount} words, recommended: ${minWords}-${maxWords}).`);
  }
  
  return feedback.join(' ');
}

function scoreCriterion(
  transcript: string,
  criterion: RubricCriterion
): CriterionResult {
  const keywordsFound = findKeywords(transcript, criterion.keywords);
  const keywordScore = calculateKeywordScore(keywordsFound.length, criterion.keywords.length);
  
  const semanticScore = calculateCosineSimilarity(transcript, criterion.description);
  
  const transcriptWords = countWords(transcript);
  const wordCountScore = calculateWordCountScore(transcriptWords, criterion.min_words, criterion.max_words);
  
  const combinedScore = (keywordScore * 0.5) + (semanticScore * 0.3) + (wordCountScore * 0.2);
  const normalizedScore = Math.min(Math.max(combinedScore * 100, 0), 100);
  
  const weightedScore = normalizedScore * criterion.weight;
  
  const feedback = generateFeedback(
    criterion.criterion_name,
    keywordsFound,
    criterion.keywords.length,
    semanticScore,
    transcriptWords,
    criterion.min_words,
    criterion.max_words
  );
  
  return {
    criterion_name: criterion.criterion_name,
    score: Math.round(normalizedScore * 10) / 10,
    weight: criterion.weight,
    weighted_score: Math.round(weightedScore * 10) / 10,
    keywords_found: keywordsFound,
    keyword_score: Math.round(keywordScore * 100) / 100,
    semantic_score: Math.round(semanticScore * 100) / 100,
    word_count_score: Math.round(wordCountScore * 100) / 100,
    feedback
  };
}

Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseKey = Deno.env.get('SUPABASE_ANON_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    if (req.method === 'POST') {
      const { transcript } = await req.json();

      if (!transcript || typeof transcript !== 'string') {
        return new Response(
          JSON.stringify({ error: 'Transcript text is required' }),
          {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' },
          }
        );
      }

      const { data: criteria, error: criteriaError } = await supabase
        .from('rubric_criteria')
        .select('*')
        .order('criterion_name');

      if (criteriaError) {
        throw criteriaError;
      }

      const results: CriterionResult[] = criteria.map((criterion: RubricCriterion) =>
        scoreCriterion(transcript, criterion)
      );

      const overallScore = results.reduce((sum, result) => sum + result.weighted_score, 0);
      const wordCount = countWords(transcript);

      const scoreData = {
        transcript_text: transcript,
        overall_score: Math.round(overallScore * 10) / 10,
        word_count: wordCount,
        results: results,
      };

      const { data: savedScore, error: saveError } = await supabase
        .from('transcript_scores')
        .insert(scoreData)
        .select()
        .single();

      if (saveError) {
        console.error('Error saving score:', saveError);
      }

      return new Response(
        JSON.stringify({
          overall_score: scoreData.overall_score,
          word_count: wordCount,
          criteria_results: results,
          timestamp: new Date().toISOString(),
        }),
        {
          status: 200,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      {
        status: 405,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  } catch (error) {
    console.error('Error processing request:', error);
    return new Response(
      JSON.stringify({ error: error.message || 'Internal server error' }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});