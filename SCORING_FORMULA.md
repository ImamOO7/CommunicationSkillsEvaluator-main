# Scoring Formula Documentation

## Overview

The Communication Skills Evaluator uses a hybrid scoring approach that combines three different methods to evaluate transcripts against a rubric. This document provides a detailed explanation of the scoring formula.

## Three-Method Approach

### 1. Rule-Based Scoring (50% of criterion score)

**Purpose**: Detect specific, expected elements in the transcript

**Method**: Keyword matching
- Each rubric criterion contains a list of keywords
- The algorithm searches for exact matches (case-insensitive)
- Keywords can be single words or phrases

**Formula**:
```
keyword_score = (keywords_found / total_keywords) × 1.5
keyword_score = min(keyword_score, 1.0)  // Cap at 1.0
```

**Example**:
- Criterion has 6 keywords: ["name", "class", "school", "age", "years old", "myself"]
- Transcript contains: "name", "class", "school", "age" (4 keywords)
- keyword_score = (4 / 6) × 1.5 = 1.0 (capped)

**Rationale**:
- Multiplying by 1.5 rewards transcripts that hit most keywords
- Capping at 1.0 prevents over-scoring
- This approach catches required structural elements

### 2. NLP-Based Scoring (30% of criterion score)

**Purpose**: Evaluate semantic relevance and content quality

**Method**: Cosine similarity between transcript and criterion description

**Algorithm**:
1. Tokenize both texts into words
2. Create a vocabulary of all unique words
3. Create frequency vectors for each text
4. Calculate cosine similarity

**Formula**:
```
vector1 = frequency_vector(transcript)
vector2 = frequency_vector(criterion_description)

dot_product = Σ(vector1[i] × vector2[i])
magnitude1 = √(Σ(vector1[i]²))
magnitude2 = √(Σ(vector2[i]²))

semantic_score = dot_product / (magnitude1 × magnitude2)
```

**Example**:
- Criterion description: "Student provides basic personal information"
- Transcript: "My name is John, I am 13 years old"
- Common words: "is", "information" (in context)
- semantic_score ≈ 0.45 (moderate similarity)

**Rationale**:
- Captures overall relevance beyond exact keyword matches
- Rewards natural language that addresses the criterion
- Lightweight and doesn't require external ML models

### 3. Word Count Scoring (20% of criterion score)

**Purpose**: Ensure appropriate depth and detail

**Method**: Validate against optional min/max word limits

**Formula**:

If no limits specified:
```
word_count_score = 1.0
```

If below minimum:
```
word_count_score = max(0.3, word_count / min_words)
```

If above maximum:
```
word_count_score = max(0.7, 1 - ((word_count - max_words) / max_words) × 0.5)
```

Within range:
```
word_count_score = 1.0
```

**Example**:
- Criterion expects 10-50 words
- Transcript section is 8 words
- word_count_score = max(0.3, 8/10) = 0.8

**Rationale**:
- Too brief = missing important details
- Too verbose = may indicate padding or lack of focus
- Minimum penalty of 30% prevents zero scores
- Above-max penalty is lighter (70% minimum) as extra detail is less problematic

## Combined Criterion Score

Each criterion combines all three methods with weights:

```
combined_score = (keyword_score × 0.5) +
                 (semantic_score × 0.3) +
                 (word_count_score × 0.2)

criterion_score = combined_score × 100  // Scale to 0-100
criterion_score = round(criterion_score, 1)  // One decimal place
```

**Example Calculation**:

Given:
- keyword_score = 0.85
- semantic_score = 0.60
- word_count_score = 1.0

```
combined_score = (0.85 × 0.5) + (0.60 × 0.3) + (1.0 × 0.2)
               = 0.425 + 0.18 + 0.2
               = 0.805

criterion_score = 0.805 × 100 = 80.5
```

## Weighted Scoring

Each criterion has a weight representing its importance:

```
weighted_score = criterion_score × criterion_weight
```

**Default Weights**:
- Personal Information: 0.20 (20%)
- Family Information: 0.15 (15%)
- Hobbies and Interests: 0.20 (20%)
- Personal Traits: 0.15 (15%)
- Academic Interests: 0.20 (20%)
- Communication Structure: 0.10 (10%)

**Total**: 1.00 (100%)

**Example**:
- Personal Information score: 80.5
- Weight: 0.20
- weighted_score = 80.5 × 0.20 = 16.1

## Overall Score Calculation

The final score is the sum of all weighted criterion scores:

```
overall_score = Σ(weighted_score_i) for all criteria
overall_score = round(overall_score, 1)
```

**Example Full Calculation**:

| Criterion | Score | Weight | Weighted Score |
|-----------|-------|--------|----------------|
| Personal Information | 85.0 | 0.20 | 17.0 |
| Family Information | 70.0 | 0.15 | 10.5 |
| Hobbies and Interests | 75.0 | 0.20 | 15.0 |
| Personal Traits | 65.0 | 0.15 | 9.75 |
| Academic Interests | 80.0 | 0.20 | 16.0 |
| Communication Structure | 90.0 | 0.10 | 9.0 |
| **Total** | | | **77.25** |

**Overall Score**: 77.3 (rounded)

## Score Interpretation

### Overall Score Ranges

- **80-100**: Excellent
  - Comprehensive information across all criteria
  - Strong keyword presence
  - High semantic relevance
  - Appropriate length

- **60-79**: Good
  - Most criteria addressed adequately
  - Some keywords present
  - Moderate semantic relevance
  - Generally appropriate length

- **40-59**: Fair
  - Several criteria partially addressed
  - Limited keyword matches
  - Low semantic relevance
  - May be too brief or unfocused

- **0-39**: Needs Improvement
  - Few criteria addressed
  - Minimal keyword presence
  - Very low semantic relevance
  - Significantly too brief or off-topic

## Feedback Generation

For each criterion, the system generates feedback including:

1. **Keywords Found**: Lists matched keywords
2. **Keyword Match Percentage**: Visual indicator of keyword coverage
3. **Semantic Relevance**: Percentage of semantic similarity
4. **Length Feedback**: Whether the section is appropriate length

**Example Feedback**:
```
"Found 4/6 relevant keywords: name, class, school, age.
Semantic relevance: 72%.
Section is appropriate length (25 words)."
```

## Edge Cases and Handling

### Empty Transcript
- All scores = 0
- Feedback indicates missing content

### Very Short Transcript (< 20 words)
- Word count scores heavily penalized
- Keyword scores likely low
- Semantic scores very low
- Overall score typically < 30

### Very Long Transcript (> 300 words)
- Word count penalties for verbose sections
- May score well if comprehensive
- Could indicate lack of conciseness

### Off-Topic Transcript
- Keyword scores = 0 or very low
- Semantic scores very low
- Only generic words might match
- Overall score typically < 20

### Perfect Transcript (Theoretical)
- All keywords present in each criterion
- High semantic similarity across all criteria
- Appropriate word counts
- Overall score: 95-100
- Note: Perfect 100 is rare due to semantic scoring variability

## Customization Options

### Adjusting Method Weights

In `score-transcript/index.ts`, modify:
```typescript
const combinedScore = (keywordScore * 0.5) +
                      (semanticScore * 0.3) +
                      (wordCountScore * 0.2);
```

**Recommendations**:
- Increase keyword weight for structure-focused evaluation
- Increase semantic weight for content-focused evaluation
- Increase word count weight to enforce length requirements

### Adjusting Criterion Weights

Modify database values to emphasize different aspects:
```sql
UPDATE rubric_criteria
SET weight = 0.25
WHERE criterion_name = 'Academic Interests';
```

Ensure all weights sum to 1.0.

### Adding New Keywords

```sql
UPDATE rubric_criteria
SET keywords = array_append(keywords, 'new_keyword')
WHERE criterion_name = 'Personal Information';
```

### Modifying Word Count Limits

```sql
UPDATE rubric_criteria
SET min_words = 15, max_words = 40
WHERE criterion_name = 'Family Information';
```

## Technical Implementation Details

### Performance Considerations

- **Time Complexity**: O(n × m) where n = transcript words, m = vocabulary size
- **Space Complexity**: O(v) where v = unique vocabulary size
- **Typical Execution Time**: 100-500ms for average transcript
- **Scalability**: Can handle transcripts up to 10,000 words efficiently

### Limitations

1. **Language**: English only (case-insensitive matching)
2. **Semantic Model**: Basic bag-of-words (not context-aware)
3. **Keyword Matching**: Exact matches only (no stemming/lemmatization)
4. **No Grammar Check**: Doesn't evaluate grammatical correctness
5. **No Pronunciation**: Assumes transcript is accurate

### Potential Improvements

1. **Advanced NLP**: Use sentence-transformers for better semantic understanding
2. **Fuzzy Matching**: Allow partial keyword matches
3. **Stemming**: Match word roots (e.g., "play", "playing", "played")
4. **N-grams**: Consider word sequences, not just individual words
5. **Grammar Scoring**: Add grammar and coherence checks
6. **Sentiment Analysis**: Evaluate tone and confidence

## Validation and Testing

### Test Cases

**Test Case 1: Complete Introduction**
- Input: Full sample transcript (Muskan example)
- Expected: Overall score 65-80
- Validates: All scoring methods working

**Test Case 2: Minimal Introduction**
- Input: "My name is John. I am 10."
- Expected: Overall score 20-35
- Validates: Low score for insufficient content

**Test Case 3: Off-Topic**
- Input: "The weather is nice today. I like pizza."
- Expected: Overall score 0-15
- Validates: Semantic and keyword filtering

**Test Case 4: Verbose Introduction**
- Input: 500-word detailed introduction
- Expected: Overall score 70-90 (depending on relevance)
- Validates: Word count penalties

### Manual Verification

To verify scoring accuracy:
1. Submit test transcript
2. Check each criterion's keyword matches against transcript
3. Verify semantic scores are reasonable (0.3-0.8 for relevant content)
4. Confirm word count scores match length expectations
5. Validate overall score is weighted sum of criterion scores

## Conclusion

This scoring system provides a balanced approach that:
- ✅ Catches specific required elements (rule-based)
- ✅ Evaluates overall relevance (NLP-based)
- ✅ Ensures appropriate depth (word count)
- ✅ Allows customization via weights
- ✅ Provides detailed, actionable feedback

The combination of methods creates a robust evaluation framework suitable for educational assessment of communication skills.
