import { useState } from 'react';
import { GraduationCap, Info } from 'lucide-react';
import TranscriptInput from './components/TranscriptInput';
import ResultsDisplay from './components/ResultsDisplay';
import { scoreTranscript } from './lib/supabase';
import { ScoringResult } from './types';

function App() {
  const [result, setResult] = useState<ScoringResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (transcript: string) => {
    setIsLoading(true);
    setError(null);

    try {
      const scoringResult = await scoreTranscript(transcript);
      setResult(scoringResult);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred while scoring the transcript');
      console.error('Error scoring transcript:', err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        <div className="mb-8 text-center">
          <div className="flex items-center justify-center gap-3 mb-3">
            <GraduationCap className="w-10 h-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-800">
              Communication Skills Evaluator
            </h1>
          </div>
          <p className="text-gray-600 text-lg">
            AI-powered analysis of student self-introductions
          </p>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm text-gray-700">
              <p className="font-medium mb-1">How it works:</p>
              <ul className="list-disc list-inside space-y-1">
                <li>Paste a transcript or load the sample introduction</li>
                <li>Our AI analyzes using rule-based keywords, semantic similarity, and rubric weighting</li>
                <li>Get detailed scores and feedback for each evaluation criterion</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <TranscriptInput onSubmit={handleSubmit} isLoading={isLoading} />

          <div>
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <p className="text-red-800 font-medium">Error</p>
                <p className="text-red-600 text-sm">{error}</p>
              </div>
            )}

            {result && <ResultsDisplay result={result} />}

            {!result && !error && (
              <div className="bg-white rounded-lg shadow-md p-12 text-center">
                <GraduationCap className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">
                  Submit a transcript to see the analysis results
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
