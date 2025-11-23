export interface CriterionResult {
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

export interface ScoringResult {
  overall_score: number;
  word_count: number;
  criteria_results: CriterionResult[];
  timestamp: string;
}
