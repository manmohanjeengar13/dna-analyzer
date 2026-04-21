'use client';

import { useAnalysis } from '@/hooks/useAnalysis';
import AnalysisForm from '@/components/analyze/AnalysisForm';
import AnalysisProgress from '@/components/analyze/AnalysisProgress';

export default function AnalyzePage() {
  const { status, reset } = useAnalysis();

  const isActive = status === 'PENDING' || status === 'RUNNING';

  return (
    <div className="max-w-xl mx-auto">
      <div className="mb-6">
        <h2 className="text-2xl font-bold mb-1">Analyze a Repository</h2>
        <p className="text-muted-foreground text-sm">
          Enter any public GitHub repository URL to generate a full DNA report.
        </p>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        {isActive ? (
          <>
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold">Analysis in progress…</h3>
              <button
                onClick={reset}
                className="text-xs text-muted-foreground hover:text-destructive transition"
              >
                Cancel
              </button>
            </div>
            <AnalysisProgress />
          </>
        ) : (
          <>
            {status === 'FAILED' && (
              <div className="mb-4 p-3 rounded-lg bg-destructive/10 border border-destructive/20 text-sm text-destructive">
                Analysis failed. Please try again.
              </div>
            )}
            <AnalysisForm />
          </>
        )}
      </div>

      {/* Tips */}
      {!isActive && (
        <div className="mt-6 rounded-xl border border-border bg-muted/30 p-4">
          <h4 className="text-sm font-semibold mb-2">Tips</h4>
          <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
            <li>Works best with repos that have at least 50 commits.</li>
            <li>Analysis takes 30–60 seconds depending on repo size.</li>
            <li>Private repos require a GitHub account connection.</li>
            <li>Rate limit: 5 analyses per hour.</li>
          </ul>
        </div>
      )}
    </div>
  );
}
