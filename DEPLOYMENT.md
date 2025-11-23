# Deployment Guide

This document provides detailed steps for deploying the Communication Skills Evaluator application locally and to production.

## Table of Contents
1. [Local Development Setup](#local-development-setup)
2. [Database Setup](#database-setup)
3. [Edge Function Deployment](#edge-function-deployment)
4. [Frontend Deployment](#frontend-deployment)
5. [Testing the Application](#testing-the-application)
6. [Troubleshooting](#troubleshooting)

## Local Development Setup

### Prerequisites
- Node.js version 18.x or higher
- npm version 9.x or higher
- Git
- A Supabase account (free tier is sufficient)

### Step 1: Clone the Repository

```bash
git clone <repository-url>
cd communication-skills-evaluator
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install all required packages including:
- React 18.3.1
- TypeScript 5.5.3
- Vite 5.4.2
- Tailwind CSS 3.4.1
- Supabase JS Client 2.57.4
- Lucide React 0.344.0

### Step 3: Environment Configuration

The project includes a `.env` file with the following variables:

```env
VITE_SUPABASE_URL=https://vlkfbuwpupzkqotrnadm.supabase.co
VITE_SUPABASE_ANON_KEY=<your-anon-key>
```

**Important**: These values are already configured for the development environment.

### Step 4: Run the Development Server

```bash
npm run dev
```

The application will start on `http://localhost:5173`

You should see output like:
```
VITE v5.4.8  ready in 300 ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

## Database Setup

### Database Schema

The database schema has already been deployed and includes two tables:

#### 1. rubric_criteria
Stores the evaluation criteria:
```sql
CREATE TABLE rubric_criteria (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  criterion_name text NOT NULL,
  description text NOT NULL,
  keywords text[] DEFAULT '{}',
  weight numeric NOT NULL DEFAULT 0.2,
  min_words integer,
  max_words integer,
  created_at timestamptz DEFAULT now()
);
```

#### 2. transcript_scores
Stores scoring results:
```sql
CREATE TABLE transcript_scores (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transcript_text text NOT NULL,
  overall_score numeric NOT NULL,
  word_count integer NOT NULL,
  results jsonb NOT NULL,
  created_at timestamptz DEFAULT now()
);
```

### Verifying Database Setup

To verify the database is properly configured:

1. Log into Supabase Dashboard: https://app.supabase.com
2. Navigate to your project
3. Go to "Table Editor"
4. You should see both `rubric_criteria` and `transcript_scores` tables
5. Check that `rubric_criteria` has 6 default criteria pre-populated

### Default Criteria Data

The following criteria are pre-configured:

| Criterion Name | Weight | Keywords |
|----------------|--------|----------|
| Personal Information | 20% | name, class, school, age, years old, myself |
| Family Information | 15% | family, mother, father, brother, sister, parents |
| Hobbies and Interests | 20% | enjoy, like, love, hobby, play, playing |
| Personal Traits | 15% | fun fact, special, unique, know about me |
| Academic Interests | 20% | subject, favorite, science, math, study |
| Communication Structure | 10% | hello, hi, thank you, listening |

## Edge Function Deployment

### Overview
The scoring logic runs as a Supabase Edge Function, which has already been deployed.

### Function Location
```
supabase/functions/score-transcript/index.ts
```

### Verifying Edge Function

1. Go to Supabase Dashboard > Edge Functions
2. You should see `score-transcript` listed
3. Check that the function is deployed and active

### Testing Edge Function Directly

You can test the Edge Function using curl:

```bash
curl -X POST https://vlkfbuwpupzkqotrnadm.supabase.co/functions/v1/score-transcript \
  -H "Authorization: Bearer <your-anon-key>" \
  -H "Content-Type: application/json" \
  -d '{"transcript": "Hello everyone, my name is John."}'
```

Expected response:
```json
{
  "overall_score": 45.2,
  "word_count": 7,
  "criteria_results": [...],
  "timestamp": "2025-11-22T10:30:00.000Z"
}
```

## Frontend Deployment

### Building for Production

1. Run the build command:
```bash
npm run build
```

2. This creates an optimized production build in the `dist/` folder:
```
dist/
├── index.html
├── assets/
│   ├── index-[hash].css
│   └── index-[hash].js
└── vite.svg
```

### Deployment Options

#### Option 1: Vercel (Recommended)

1. Install Vercel CLI:
```bash
npm install -g vercel
```

2. Deploy:
```bash
vercel
```

3. Follow the prompts to link your project

#### Option 2: Netlify

1. Install Netlify CLI:
```bash
npm install -g netlify-cli
```

2. Deploy:
```bash
netlify deploy --prod
```

3. Point to the `dist/` folder when prompted

#### Option 3: GitHub Pages

1. Install gh-pages:
```bash
npm install --save-dev gh-pages
```

2. Add to package.json:
```json
{
  "scripts": {
    "predeploy": "npm run build",
    "deploy": "gh-pages -d dist"
  }
}
```

3. Deploy:
```bash
npm run deploy
```

#### Option 4: Static Hosting (S3, Firebase, etc.)

Simply upload the contents of the `dist/` folder to your static hosting provider.

### Important: CORS Configuration

The Edge Function already includes proper CORS headers:
```typescript
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Client-Info, Apikey',
};
```

No additional CORS configuration is needed.

## Testing the Application

### Manual Testing Checklist

1. **Load Application**
   - [ ] Application loads without errors
   - [ ] UI displays correctly on desktop
   - [ ] UI displays correctly on mobile

2. **Load Sample Transcript**
   - [ ] Click "Load Sample" button
   - [ ] Sample transcript populates the textarea
   - [ ] Text is fully readable

3. **Score Transcript**
   - [ ] Click "Score Transcript" button
   - [ ] Loading state displays
   - [ ] Results appear after 1-3 seconds

4. **Verify Results**
   - [ ] Overall score displays (should be ~60-75 for sample)
   - [ ] Word count is shown (should be ~120 words)
   - [ ] All 6 criteria show results
   - [ ] Each criterion shows:
     - Score (0-100)
     - Keywords found
     - Semantic similarity percentage
     - Feedback text

5. **Test Custom Transcript**
   - [ ] Clear the textarea
   - [ ] Enter custom text
   - [ ] Submit and verify results

6. **Error Handling**
   - [ ] Submit empty transcript (should show validation)
   - [ ] Check error display formatting

### Automated Testing

Run type checking:
```bash
npm run typecheck
```

Build verification:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

### Performance Testing

1. **Check Initial Load Time**
   - Should be under 2 seconds on good connection

2. **Check Scoring Response Time**
   - Edge Function should respond in 500-2000ms

3. **Check Bundle Size**
   - Main JS bundle should be under 300KB (gzipped: ~85KB)
   - CSS should be under 15KB (gzipped: ~3KB)

## Troubleshooting

### Issue: Environment Variables Not Found

**Symptom**: Error message about missing Supabase URL or Key

**Solution**:
1. Verify `.env` file exists in project root
2. Check that variables start with `VITE_`
3. Restart the dev server after modifying `.env`

### Issue: Edge Function Returns 404

**Symptom**: "Failed to score transcript" error

**Solution**:
1. Verify Edge Function is deployed in Supabase Dashboard
2. Check the function URL matches your Supabase project
3. Test the function directly using curl (see above)

### Issue: CORS Errors

**Symptom**: Browser console shows CORS policy errors

**Solution**:
1. Verify Edge Function includes proper CORS headers
2. Check that Authorization header includes the anon key
3. Ensure OPTIONS request handler is present in Edge Function

### Issue: Database Connection Failed

**Symptom**: "Failed to fetch criteria" or database errors

**Solution**:
1. Verify Supabase project is active
2. Check Row Level Security policies allow anonymous access
3. Verify tables exist with correct schema

### Issue: Build Fails

**Symptom**: Errors during `npm run build`

**Solution**:
1. Clear node_modules and reinstall:
```bash
rm -rf node_modules package-lock.json
npm install
```

2. Check for TypeScript errors:
```bash
npm run typecheck
```

3. Verify all imports are correct

### Issue: Slow Performance

**Symptom**: Scoring takes more than 5 seconds

**Solution**:
1. Check Supabase project region (closer is better)
2. Verify Edge Function logs for errors
3. Consider optimizing the similarity calculation
4. Check network tab in browser DevTools

## Monitoring and Logs

### View Edge Function Logs

1. Go to Supabase Dashboard
2. Navigate to Edge Functions
3. Click on `score-transcript`
4. View the "Logs" tab

### Check Database Usage

1. Go to Supabase Dashboard
2. Navigate to Settings > Usage
3. Monitor:
   - Database size
   - API requests
   - Edge Function invocations

## Security Considerations

1. **API Keys**: The anon key is safe to expose in frontend code
2. **RLS Policies**: Ensure Row Level Security is enabled on all tables
3. **Rate Limiting**: Consider implementing rate limiting for production
4. **Input Validation**: Edge Function validates input before processing

## Performance Optimization

### For Production

1. Enable gzip compression on your hosting provider
2. Set proper cache headers for static assets
3. Consider CDN for global distribution
4. Monitor Core Web Vitals

### Recommended Settings

```
Cache-Control: public, max-age=31536000, immutable  # For hashed assets
Cache-Control: no-cache  # For index.html
```

## Backup and Recovery

### Database Backup

Supabase automatically backs up your database. To create manual backup:

1. Go to Database > Backups in Supabase Dashboard
2. Click "Create Backup"

### Code Backup

Ensure your code is:
1. Committed to Git
2. Pushed to GitHub/GitLab
3. Tagged for each release

## Scaling Considerations

The current architecture can handle:
- **Concurrent Users**: 100-1000+ (depends on Supabase plan)
- **Requests per minute**: 500-5000+ (Edge Function limits)
- **Database Size**: Millions of transcripts (PostgreSQL scale)

For higher loads, consider:
1. Upgrading Supabase plan
2. Implementing caching layer
3. Optimizing database queries
4. Adding rate limiting

## Support

For issues or questions:
1. Check this deployment guide
2. Review the main README.md
3. Check Supabase documentation
4. Review Edge Function logs
5. Contact the development team

## Changelog

### Version 1.0.0 (2025-11-22)
- Initial release
- 6 default evaluation criteria
- Rule-based + NLP + weighted scoring
- Responsive web interface
- Supabase backend integration
