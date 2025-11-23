# Communication Skills Evaluator

An AI-powered tool for analyzing and scoring student self-introduction transcripts based on multiple evaluation criteria.

## Overview

This application evaluates student communication skills by analyzing transcribed self-introductions. It uses a combination of:
- **Rule-based scoring**: Keyword matching and word count validation
- **NLP-based semantic scoring**: Cosine similarity between transcript and rubric descriptions
- **Rubric-driven weighting**: Combines signals according to configurable criterion weights

## Features

- Simple web interface for transcript input
- Real-time scoring with detailed per-criterion feedback
- Sample transcript included for testing
- Persistent storage of scoring results
- Responsive design for mobile and desktop

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Supabase Edge Functions (Deno runtime)
- **Database**: Supabase PostgreSQL with Row Level Security
- **Icons**: Lucide React
- **Deployment**: Supabase (backend) + Vite build (frontend)

## Architecture

### Database Schema

#### `rubric_criteria` Table
Stores evaluation criteria with the following fields:
- `criterion_name`: Name of the criterion (e.g., "Personal Information")
- `description`: What should be evaluated
- `keywords`: Array of keywords to search for
- `weight`: Criterion weight (0-1), all weights sum to 1.0
- `min_words` / `max_words`: Optional word count constraints

#### `transcript_scores` Table
Stores analysis results:
- `transcript_text`: Input transcript
- `overall_score`: Final score (0-100)
- `word_count`: Total words in transcript
- `results`: JSON with detailed per-criterion results

### Scoring Algorithm

For each criterion:

1. **Keyword Score (50% weight)**
   - Searches for keyword matches in transcript
   - Score = (keywords_found / total_keywords) * 1.5, capped at 1.0

2. **Semantic Score (30% weight)**
   - Calculates cosine similarity between transcript and criterion description
   - Uses bag-of-words vector representation

3. **Word Count Score (20% weight)**
   - Validates against min/max word limits if specified
   - Penalizes transcripts that are too short or too long

4. **Combined Score**
   - `criterion_score = (keyword_score * 0.5) + (semantic_score * 0.3) + (word_count_score * 0.2)`
   - Normalized to 0-100 scale
   - `weighted_score = criterion_score * criterion_weight`

5. **Overall Score**
   - Sum of all weighted criterion scores
   - Final score: 0-100

## Installation

### Prerequisites
- Node.js 18+ and npm
- Supabase account (database already configured)

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd <project-directory>
```

2. Install dependencies:
```bash
npm install
```

3. Environment variables are already configured in `.env`:
```
VITE_SUPABASE_URL=<your-supabase-url>
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

4. The database schema and Edge Function are already deployed.

## Running Locally

### Development Mode
```bash
npm run dev
```

The application will be available at `http://localhost:5173`

### Production Build
```bash
npm run build
npm run preview
```

### Type Checking
```bash
npm run typecheck
```

## Usage

1. Open the application in your browser
2. Either:
   - Paste a transcript into the text area, or
   - Click "Load Sample" to use the provided example
3. Click "Score Transcript"
4. View the detailed results including:
   - Overall score (0-100)
   - Word count
   - Per-criterion breakdown with:
     - Individual scores
     - Keywords found
     - Semantic similarity percentage
     - Detailed feedback

## Default Rubric Criteria

The application evaluates transcripts on 6 criteria:

1. **Personal Information (20%)**: Name, class, school, age
2. **Family Information (15%)**: Family members and characteristics
3. **Hobbies and Interests (20%)**: Activities and interests
4. **Personal Traits (15%)**: Unique facts and characteristics
5. **Academic Interests (20%)**: Favorite subjects and academic goals
6. **Communication Structure (10%)**: Opening, closing, and overall structure

## Sample Transcript

The application includes this sample transcript for testing:

> "Hello everyone, myself Muskan, studying in class 8th B section from Christ Public School. I am 13 years old. I live with my family. There are 3 people in my family, me, my mother and my father. One special thing about my family is that they are very kind hearted to everyone and soft spoken. One thing I really enjoy is play, playing cricket and taking wickets. A fun fact about me is that I see in mirror and talk by myself. One thing people don't know about me is that I once stole a toy from one of my cousin. My favorite subject is science because it is very interesting. Through science I can explore the whole world and make the discoveries and improve the lives of others. Thank you for listening."

## API Endpoints

### Score Transcript
**Endpoint**: `POST /functions/v1/score-transcript`

**Request Body**:
```json
{
  "transcript": "string"
}
```

**Response**:
```json
{
  "overall_score": 85.5,
  "word_count": 120,
  "criteria_results": [
    {
      "criterion_name": "Personal Information",
      "score": 90.0,
      "weight": 0.2,
      "weighted_score": 18.0,
      "keywords_found": ["name", "class", "school", "age"],
      "keyword_score": 0.85,
      "semantic_score": 0.72,
      "word_count_score": 1.0,
      "feedback": "Found 4/6 relevant keywords..."
    }
  ],
  "timestamp": "2025-11-22T10:30:00.000Z"
}
```

## Project Structure

```
project/
├── src/
│   ├── components/
│   │   ├── TranscriptInput.tsx    # Input form component
│   │   └── ResultsDisplay.tsx     # Results visualization
│   ├── lib/
│   │   └── supabase.ts            # Supabase client & API calls
│   ├── types.ts                   # TypeScript interfaces
│   ├── App.tsx                    # Main application
│   ├── main.tsx                   # Entry point
│   └── index.css                  # Tailwind styles
├── supabase/
│   └── functions/
│       └── score-transcript/
│           └── index.ts           # Edge Function logic
├── package.json
├── vite.config.ts
├── tailwind.config.js
└── README.md
```

## Deployment

### Frontend (Vite Build)
```bash
npm run build
# Deploy the `dist/` folder to any static hosting service
```

### Backend (Edge Functions)
Edge Functions are already deployed to Supabase and automatically updated.

### Database Migrations
Database schema is already deployed. To modify:
1. Update the migration in your local environment
2. Apply using Supabase CLI or management tools

## Design Decisions

### Why Cosine Similarity for NLP?
- Lightweight and doesn't require external ML models
- Works well for short text comparisons
- Fast computation suitable for edge functions
- No API keys or external dependencies needed

### Why Supabase Edge Functions?
- Built on Deno runtime with modern JavaScript features
- Automatic scaling and deployment
- Direct database access without separate backend server
- CORS support out of the box

### Why Combined Scoring Approach?
- **Rule-based** catches specific required elements (keywords)
- **Semantic** evaluates overall relevance and content quality
- **Word count** ensures appropriate depth without verbosity
- **Weights** allow customization for different evaluation priorities

## Customization

### Adding New Criteria
Insert into `rubric_criteria` table:
```sql
INSERT INTO rubric_criteria (criterion_name, description, keywords, weight, min_words, max_words)
VALUES ('New Criterion', 'Description...', ARRAY['keyword1', 'keyword2'], 0.15, 10, 30);
```

Note: Ensure all weights sum to 1.0 across all criteria.

### Modifying Scoring Algorithm
Edit `supabase/functions/score-transcript/index.ts`:
- Adjust the weight distribution in `scoreCriterion()`
- Modify scoring functions for different behaviors
- Redeploy the Edge Function after changes

## Limitations

- NLP uses simple cosine similarity (not advanced transformers)
- English language only
- Requires manual rubric configuration
- No real-time audio transcription (accepts pre-transcribed text)

## Future Enhancements

- Integration with advanced NLP models (sentence-transformers)
- Multi-language support
- Audio file upload with automatic transcription
- Historical score tracking and analytics
- Export results to PDF/Excel
- Customizable rubric weights via UI
- Batch processing for multiple transcripts

## License

This project is created for educational purposes as part of the Nirmaan AI Intern Case Study.

## Contact

For questions or issues, please contact the development team.
