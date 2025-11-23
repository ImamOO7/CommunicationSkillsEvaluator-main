# Quick Start Guide

Get the Communication Skills Evaluator running in under 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm installed
- Git installed

## Installation Steps

### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd communication-skills-evaluator

# Install dependencies
npm install
```

### 2. Verify Environment

Check that the `.env` file exists and contains:
```env
VITE_SUPABASE_URL=https://vlkfbuwpupzkqotrnadm.supabase.co
VITE_SUPABASE_ANON_KEY=<your-key>
```

### 3. Start Development Server

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

## First Test

1. Click the "Load Sample" button
2. Click "Score Transcript"
3. View the results

Expected output:
- Overall Score: ~60-75
- Word Count: ~120
- 6 criteria with detailed scores

## Build for Production

```bash
npm run build
```

The production files will be in the `dist/` folder.

## What's Included

- Database schema (already deployed)
- Edge Function for scoring (already deployed)
- React frontend with Tailwind CSS
- Sample transcript for testing
- 6 default evaluation criteria

## Project Structure

```
src/
├── components/          # React components
│   ├── TranscriptInput.tsx
│   └── ResultsDisplay.tsx
├── lib/
│   └── supabase.ts     # API client
├── types.ts            # TypeScript types
└── App.tsx             # Main app

supabase/functions/
└── score-transcript/   # Edge Function
```

## Available Commands

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run typecheck` - Check TypeScript types
- `npm run lint` - Lint code

## Need Help?

- See [README.md](./README.md) for full documentation
- See [DEPLOYMENT.md](./DEPLOYMENT.md) for deployment guide
- See [SCORING_FORMULA.md](./SCORING_FORMULA.md) for algorithm details

## Next Steps

1. Test with your own transcripts
2. Customize rubric criteria in database
3. Adjust scoring weights if needed
4. Deploy to production

## Troubleshooting

**Port already in use?**
```bash
# Kill the process or use a different port
npm run dev -- --port 3000
```

**Build errors?**
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
```

**Edge Function not responding?**
- Check Supabase Dashboard > Edge Functions
- Verify the function is deployed and active
- Check browser console for errors

## Support

For detailed troubleshooting, see the [DEPLOYMENT.md](./DEPLOYMENT.md) guide.
