import { Award, BarChart3, CheckCircle2, MessageSquare } from 'lucide-react';
import { ScoringResult } from '../types';

interface ResultsDisplayProps {
  result: ScoringResult;
}

export default function ResultsDisplay({ result }: ResultsDisplayProps) {
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-green-50 border-green-200';
    if (score >= 60) return 'bg-yellow-50 border-yellow-200';
    return 'bg-red-50 border-red-200';
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-6">
        <Award className="w-6 h-6 text-blue-600" />
        <h2 className="text-2xl font-semibold text-gray-800">Scoring Results</h2>
      </div>

      <div className={`rounded-lg border-2 p-6 mb-6 ${getScoreBgColor(result.overall_score)}`}>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 mb-1">Overall Score</p>
            <p className={`text-5xl font-bold ${getScoreColor(result.overall_score)}`}>
              {result.overall_score}
            </p>
          </div>
          <div className="text-right">
            <p className="text-sm font-medium text-gray-600 mb-1">Word Count</p>
            <p className="text-3xl font-semibold text-gray-700">{result.word_count}</p>
          </div>
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex items-center gap-2 mb-3">
          <BarChart3 className="w-5 h-5 text-gray-600" />
          <h3 className="text-lg font-semibold text-gray-800">Per-Criterion Analysis</h3>
        </div>

        {result.criteria_results.map((criterion, index) => (
          <div
            key={index}
            className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
          >
            <div className="flex justify-between items-start mb-3">
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800 mb-1">{criterion.criterion_name}</h4>
                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span>Weight: {(criterion.weight * 100).toFixed(0)}%</span>
                  <span className={`font-semibold ${getScoreColor(criterion.score)}`}>
                    Score: {criterion.score}/100
                  </span>
                  <span className="text-gray-500">
                    Weighted: {criterion.weighted_score.toFixed(1)}
                  </span>
                </div>
              </div>
            </div>

            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
              <div
                className={`h-2 rounded-full transition-all ${
                  criterion.score >= 80
                    ? 'bg-green-500'
                    : criterion.score >= 60
                    ? 'bg-yellow-500'
                    : 'bg-red-500'
                }`}
                style={{ width: `${criterion.score}%` }}
              />
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-700">Keywords Found:</span>{' '}
                  <span className="text-gray-600">
                    {criterion.keywords_found.length > 0
                      ? criterion.keywords_found.join(', ')
                      : 'None'}
                  </span>
                  <span className="text-gray-500 ml-2">
                    ({(criterion.keyword_score * 100).toFixed(0)}% match)
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <BarChart3 className="w-4 h-4 text-blue-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-700">Semantic Similarity:</span>{' '}
                  <span className="text-gray-600">
                    {(criterion.semantic_score * 100).toFixed(0)}%
                  </span>
                </div>
              </div>

              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 text-gray-600 mt-0.5 flex-shrink-0" />
                <div>
                  <span className="font-medium text-gray-700">Feedback:</span>{' '}
                  <span className="text-gray-600">{criterion.feedback}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 p-4 bg-gray-50 rounded-lg text-sm text-gray-600">
        <p>
          <span className="font-medium">Analysis completed at:</span>{' '}
          {new Date(result.timestamp).toLocaleString()}
        </p>
      </div>
    </div>
  );
}
