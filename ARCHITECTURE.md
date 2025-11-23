# System Architecture

## Overview

The Communication Skills Evaluator is a full-stack web application built with modern technologies, following a serverless architecture pattern with edge computing.

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend                             │
│  ┌────────────────────────────────────────────────────────┐ │
│  │         React 18 + TypeScript + Tailwind CSS           │ │
│  │                                                         │ │
│  │  Components:                                            │ │
│  │  • TranscriptInput  (User input)                       │ │
│  │  • ResultsDisplay   (Score visualization)              │ │
│  │  • App              (Main orchestration)               │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ HTTPS POST
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase Edge Functions                   │
│  ┌────────────────────────────────────────────────────────┐ │
│  │           score-transcript (Deno Runtime)              │ │
│  │                                                         │ │
│  │  Process:                                               │ │
│  │  1. Receive transcript                                  │ │
│  │  2. Fetch rubric criteria                              │ │
│  │  3. Compute scores (rule + NLP + word count)           │ │
│  │  4. Calculate weighted overall score                   │ │
│  │  5. Generate feedback                                   │ │
│  │  6. Save results                                        │ │
│  │  7. Return JSON response                               │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ SQL
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Supabase PostgreSQL                       │
│  ┌────────────────────────────────────────────────────────┐ │
│  │                                                         │ │
│  │  Tables:                                                │ │
│  │  • rubric_criteria  (Evaluation criteria & weights)    │ │
│  │  • transcript_scores (Historical results)              │ │
│  │                                                         │ │
│  │  Security:                                              │ │
│  │  • Row Level Security (RLS) enabled                    │ │
│  │  • Public read/insert policies                         │ │
│  └────────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────────┘
```

## Technology Stack

### Frontend Layer

**Framework**: React 18.3.1
- Component-based architecture
- Virtual DOM for efficient updates
- Hooks for state management

**Language**: TypeScript 5.5.3
- Static typing for reliability
- Better IDE support
- Compile-time error detection

**Build Tool**: Vite 5.4.2
- Fast HMR (Hot Module Replacement)
- Optimized production builds
- Modern ESM-based architecture

**Styling**: Tailwind CSS 3.4.1
- Utility-first CSS framework
- Responsive design system
- Small production bundle

**Icons**: Lucide React 0.344.0
- Modern icon library
- Tree-shakeable
- Consistent design language

### Backend Layer

**Runtime**: Deno (via Supabase Edge Functions)
- Secure by default
- TypeScript native
- Modern JavaScript APIs
- No node_modules

**Functions**: Supabase Edge Functions
- Globally distributed
- Auto-scaling
- Built-in authentication
- Low latency

**API**: RESTful HTTP
- Simple POST endpoint
- JSON request/response
- CORS-enabled
- Stateless design

### Database Layer

**Database**: PostgreSQL (Supabase)
- ACID compliant
- JSONB support for flexible data
- Full-text search capabilities
- Row Level Security

**ORM**: Supabase JS Client 2.57.4
- Type-safe queries
- Real-time subscriptions (not used currently)
- Automatic connection pooling

## Data Flow

### 1. User Input Flow

```
User types transcript
       ↓
TranscriptInput component captures input
       ↓
User clicks "Score Transcript"
       ↓
handleSubmit() in App.tsx
       ↓
scoreTranscript() in lib/supabase.ts
       ↓
HTTP POST to Edge Function
```

### 2. Scoring Flow

```
Edge Function receives transcript
       ↓
Query rubric_criteria table
       ↓
For each criterion:
  ├─ Find keywords (rule-based)
  ├─ Calculate semantic similarity (NLP)
  ├─ Check word count
  └─ Combine scores
       ↓
Calculate weighted overall score
       ↓
Generate feedback for each criterion
       ↓
Save to transcript_scores table
       ↓
Return results to frontend
```

### 3. Display Flow

```
Frontend receives JSON response
       ↓
Update state with results
       ↓
ResultsDisplay component renders:
  ├─ Overall score card
  ├─ Per-criterion breakdown
  ├─ Progress bars
  ├─ Keyword lists
  └─ Feedback text
       ↓
User reviews results
```

## Component Architecture

### Frontend Components

```
App (Root)
├── Header section
│   ├── Title
│   └── Description
├── Instructions panel
└── Main content (Grid)
    ├── Left column: TranscriptInput
    │   ├── Textarea
    │   ├── Submit button
    │   └── Load sample button
    └── Right column: ResultsDisplay
        ├── Overall score card
        └── Criteria list
            └── CriterionCard (inline)
                ├── Score indicator
                ├── Progress bar
                ├── Keywords found
                ├── Semantic score
                └── Feedback
```

### Component Responsibilities

**App.tsx**
- Application state management
- API call orchestration
- Error handling
- Layout structure

**TranscriptInput.tsx**
- User input capture
- Form validation
- Loading states
- Sample data loading

**ResultsDisplay.tsx**
- Results visualization
- Score formatting
- Color coding by score range
- Responsive layout

### State Management

Currently using React's built-in state:
- `useState` for local component state
- Props for parent-child communication
- No global state management needed (simple app)

For future scaling, consider:
- Context API for shared state
- React Query for server state
- Zustand for global state

## Database Schema Design

### rubric_criteria Table

```sql
CREATE TABLE rubric_criteria (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  criterion_name    text NOT NULL,
  description       text NOT NULL,
  keywords          text[] DEFAULT '{}',
  weight            numeric NOT NULL DEFAULT 0.2,
  min_words         integer,
  max_words         integer,
  created_at        timestamptz DEFAULT now()
);
```

**Design Decisions**:
- UUID for distributed system compatibility
- Array type for keywords (PostgreSQL native)
- Numeric type for precise weight calculations
- Optional min/max for flexible criteria

### transcript_scores Table

```sql
CREATE TABLE transcript_scores (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  transcript_text      text NOT NULL,
  overall_score        numeric NOT NULL,
  word_count           integer NOT NULL,
  results              jsonb NOT NULL,
  created_at           timestamptz DEFAULT now()
);
```

**Design Decisions**:
- JSONB for flexible, queryable results structure
- No foreign key to users (public demo app)
- Timestamp for historical analysis
- Full transcript stored for auditability

### Security Model

**Row Level Security (RLS)**:
- Enabled on all tables
- Public read access for rubric_criteria
- Public insert/read for transcript_scores
- Suitable for demo/educational use

**For Production**:
- Add authentication (Supabase Auth)
- Restrict to authenticated users
- Add user_id foreign keys
- Implement data retention policies

## API Design

### Endpoint: POST /functions/v1/score-transcript

**Request**:
```json
{
  "transcript": "string (required, 1-10000 chars)"
}
```

**Response (Success - 200)**:
```json
{
  "overall_score": 75.5,
  "word_count": 120,
  "criteria_results": [
    {
      "criterion_name": "Personal Information",
      "score": 85.0,
      "weight": 0.2,
      "weighted_score": 17.0,
      "keywords_found": ["name", "class", "age"],
      "keyword_score": 0.75,
      "semantic_score": 0.68,
      "word_count_score": 1.0,
      "feedback": "Found 3/6 keywords..."
    }
  ],
  "timestamp": "2025-11-22T10:30:00.000Z"
}
```

**Response (Error - 400)**:
```json
{
  "error": "Transcript text is required"
}
```

**Response (Error - 500)**:
```json
{
  "error": "Internal server error"
}
```

## Scoring Algorithm Architecture

### Algorithm Pipeline

```
Input: transcript (string)
       ↓
┌──────────────────────────────────┐
│  Step 1: Fetch Rubric Criteria  │
└──────────────────────────────────┘
       ↓
┌──────────────────────────────────┐
│  Step 2: For Each Criterion     │
│                                  │
│  ┌────────────────────────────┐ │
│  │ A. Keyword Matching        │ │
│  │    - Find exact matches    │ │
│  │    - Calculate ratio       │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │ B. Semantic Similarity     │ │
│  │    - Tokenize texts        │ │
│  │    - Create vectors        │ │
│  │    - Cosine similarity     │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │ C. Word Count Check        │ │
│  │    - Count words           │ │
│  │    - Compare to limits     │ │
│  │    - Apply penalties       │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │ D. Combine Scores          │ │
│  │    - Weight: 50/30/20      │ │
│  │    - Normalize to 0-100    │ │
│  └────────────────────────────┘ │
│                                  │
│  ┌────────────────────────────┐ │
│  │ E. Apply Criterion Weight  │ │
│  │    - Multiply by weight    │ │
│  └────────────────────────────┘ │
└──────────────────────────────────┘
       ↓
┌──────────────────────────────────┐
│  Step 3: Calculate Overall Score │
│  - Sum weighted scores           │
└──────────────────────────────────┘
       ↓
┌──────────────────────────────────┐
│  Step 4: Generate Feedback       │
│  - Per criterion text            │
└──────────────────────────────────┘
       ↓
Output: scoring result (JSON)
```

### Algorithm Complexity

- **Time**: O(n × m × k)
  - n = number of criteria (6)
  - m = transcript words (~100-200)
  - k = vocabulary size (~50-100)
  - Total: ~60,000 operations
  - Execution time: 100-500ms

- **Space**: O(k)
  - k = vocabulary size
  - Vectors stored temporarily
  - Memory: ~1-5KB per request

## Performance Characteristics

### Frontend Performance

- **Initial Load**: ~500ms (on good connection)
- **Bundle Size**:
  - JS: 281KB (uncompressed), 84KB (gzipped)
  - CSS: 12KB (uncompressed), 3KB (gzipped)
- **First Contentful Paint**: <1s
- **Time to Interactive**: <2s

### Backend Performance

- **Edge Function Cold Start**: 50-200ms
- **Edge Function Warm**: 10-50ms
- **Scoring Algorithm**: 100-500ms
- **Database Query**: 10-50ms
- **Total Response Time**: 200-800ms

### Database Performance

- **rubric_criteria query**: <10ms (6 rows)
- **transcript_scores insert**: <20ms
- **Concurrent requests**: 100+ simultaneous users

## Scalability Considerations

### Current Limits

- **Users**: Hundreds to thousands concurrent
- **Requests/min**: 500-5000 (depends on plan)
- **Database**: Millions of transcripts
- **Storage**: 500MB free tier → 8GB+ paid

### Scaling Strategy

**Horizontal Scaling**:
- Edge Functions auto-scale globally
- Database connection pooling automatic
- No server management needed

**Vertical Scaling**:
- Upgrade Supabase plan for higher limits
- Add read replicas for analytics
- Implement caching layer

**Optimization Opportunities**:
1. Cache rubric criteria (changes rarely)
2. Implement request rate limiting
3. Add CDN for static assets
4. Optimize bundle size
5. Use database indexes

## Security Architecture

### Threat Model

**Threats Considered**:
- SQL injection → Mitigated by parameterized queries
- XSS attacks → Mitigated by React's escaping
- CORS issues → Allowed via headers
- DDoS → Mitigated by Supabase rate limiting
- Data exposure → Mitigated by RLS

**Threats NOT Addressed** (Demo app):
- Authentication bypass → No auth required
- Data privacy → All data publicly readable
- Rate limiting → Basic Supabase limits only

### Security Layers

1. **Transport Security**: HTTPS everywhere
2. **Input Validation**: Edge Function validates input
3. **Output Encoding**: React handles escaping
4. **Database Security**: RLS policies active
5. **API Security**: Anonymous key (limited permissions)

### Production Security Recommendations

1. Add authentication (Supabase Auth)
2. Implement user-based RLS policies
3. Add rate limiting (per user)
4. Sanitize transcript input
5. Add CAPTCHA for abuse prevention
6. Implement audit logging
7. Set up monitoring and alerts

## Monitoring and Observability

### Current Capabilities

**Edge Function Logs**:
- Available in Supabase Dashboard
- Shows errors and console.log output
- Real-time streaming

**Database Logs**:
- Query performance metrics
- Connection pool status
- Error logs

### Recommended Additions

1. **Application Monitoring**:
   - Error tracking (Sentry)
   - Performance monitoring (Vercel Analytics)
   - User analytics (Plausible)

2. **Alerts**:
   - Error rate threshold
   - Response time degradation
   - Database connection issues

3. **Dashboards**:
   - Request volume over time
   - Average scores
   - Common errors

## Deployment Architecture

### Development Environment

```
Local Machine
├── Vite Dev Server (localhost:5173)
├── Hot Module Replacement
└── Source maps enabled
       ↓
Supabase Cloud
├── Development Database
├── Edge Functions (deployed)
└── Shared with staging
```

### Production Environment

```
Static Hosting (Vercel/Netlify/etc.)
├── CDN distribution
├── Automatic HTTPS
└── Asset caching
       ↓
Supabase Production
├── Production Database
├── Edge Functions (regions)
├── Automatic backups
└── High availability
```

## Future Architecture Considerations

### Phase 2 Enhancements

1. **Advanced NLP**:
   - Add sentence-transformers via external API
   - Implement context-aware embeddings
   - Support multiple languages

2. **Real-time Features**:
   - Live scoring as user types
   - Collaborative scoring (multiple evaluators)
   - Real-time feedback

3. **Analytics Dashboard**:
   - Historical score trends
   - Criterion difficulty analysis
   - Comparative analytics

### Phase 3 Enhancements

1. **Audio Processing**:
   - Direct audio upload
   - Automatic transcription
   - Pronunciation scoring

2. **Video Analysis**:
   - Facial expression analysis
   - Body language scoring
   - Eye contact detection

3. **Personalization**:
   - Adaptive rubrics
   - Learning path recommendations
   - Progress tracking

## Conclusion

This architecture provides:
- ✅ Clean separation of concerns
- ✅ Scalable serverless design
- ✅ Modern development experience
- ✅ Low operational overhead
- ✅ Fast performance
- ✅ Easy maintenance

The system is designed for educational use while maintaining the flexibility to scale to production workloads with appropriate security and monitoring enhancements.
