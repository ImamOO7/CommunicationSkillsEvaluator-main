/*
  # Create Rubric and Scoring Tables

  1. New Tables
    - `rubric_criteria`
      - `id` (uuid, primary key)
      - `criterion_name` (text) - Name of the criterion (e.g., "Personal Information")
      - `description` (text) - Description of what should be evaluated
      - `keywords` (text array) - Keywords to look for in transcript
      - `weight` (numeric) - Weight of this criterion (0-1)
      - `min_words` (integer, optional) - Minimum word count
      - `max_words` (integer, optional) - Maximum word count
      - `created_at` (timestamptz)
    
    - `transcript_scores`
      - `id` (uuid, primary key)
      - `transcript_text` (text) - The input transcript
      - `overall_score` (numeric) - Final score 0-100
      - `word_count` (integer) - Total words in transcript
      - `results` (jsonb) - Detailed per-criterion results
      - `created_at` (timestamptz)

  2. Security
    - Enable RLS on both tables
    - Allow public read access for rubric criteria
    - Allow public insert for transcript scores (for demo purposes)
*/

CREATE TABLE IF NOT EXISTS rubric_criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  criterion_name text NOT NULL,
  description text NOT NULL,
  keywords text[] DEFAULT '{}',
  weight numeric NOT NULL DEFAULT 0.2,
  min_words integer,
  max_words integer,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS transcript_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transcript_text text NOT NULL,
  overall_score numeric NOT NULL,
  word_count integer NOT NULL,
  results jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE rubric_criteria ENABLE ROW LEVEL SECURITY;
ALTER TABLE transcript_scores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Allow public read access to rubric criteria"
  ON rubric_criteria
  FOR SELECT
  TO anon
  USING (true);

CREATE POLICY "Allow public insert of transcript scores"
  ON transcript_scores
  FOR INSERT
  TO anon
  WITH CHECK (true);

CREATE POLICY "Allow public read of transcript scores"
  ON transcript_scores
  FOR SELECT
  TO anon
  USING (true);

-- Insert default rubric criteria based on typical self-introduction evaluation
INSERT INTO rubric_criteria (criterion_name, description, keywords, weight, min_words, max_words) VALUES
  ('Personal Information', 'Student provides basic personal information including name, class, school, age', ARRAY['name', 'class', 'school', 'age', 'years old', 'myself'], 0.20, 10, 50),
  ('Family Information', 'Student talks about family members and family characteristics', ARRAY['family', 'mother', 'father', 'brother', 'sister', 'parents', 'people'], 0.15, 10, 40),
  ('Hobbies and Interests', 'Student shares hobbies, interests, or activities they enjoy', ARRAY['enjoy', 'like', 'love', 'hobby', 'play', 'playing', 'interest'], 0.20, 10, 50),
  ('Personal Traits', 'Student shares unique facts or characteristics about themselves', ARRAY['fun fact', 'special', 'unique', 'know about me', 'trait'], 0.15, 5, 40),
  ('Academic Interests', 'Student discusses favorite subjects or academic interests', ARRAY['subject', 'favorite', 'science', 'math', 'english', 'study', 'learn'], 0.20, 10, 50),
  ('Communication Structure', 'Introduction has clear opening and closing, proper structure', ARRAY['hello', 'hi', 'thank you', 'listening', 'everyone'], 0.10, 5, 20)
ON CONFLICT DO NOTHING;