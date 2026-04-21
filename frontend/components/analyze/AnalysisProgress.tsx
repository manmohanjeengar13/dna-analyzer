'use client';

import { useAnalysis } from '@/hooks/useAnalysis';

export default function AnalysisProgress() {
  const { progress, currentStep, status, reset } = useAnalysis();

  return (
    <div className="flex flex-col items-center justify-center py-16 space-y-8">
      {/* DNA helix animation */}
      <div className="dna-helix text-blue-500">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="dna-strand" style={{ animationDelay: `${i * 0.18}s` }}>
            <div className="dna-dot" />
            <div className="w-16 h-px bg-blue-200 self-center" />
            <div className="dna-dot" />
          </div>
        ))}
      </div>

      <div className="w-full max-w-sm space-y-3">
        <div className="flex justify-between text-sm">
          <span className="text-muted-foreground">{currentStep || 'Initializing…'}</span>
          <span className="font-semibold">{progress}%</span>
        </div>

        {/* Progress bar */}
        <div className="w-full h-2.5 bg-muted rounded-full overflow-hidden">
          <div
            className="h-full bg-primary rounded-full transition-all duration-500"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-center text-muted-foreground">
          {status === 'PENDING' && 'Waiting for worker…'}
          {status === 'RUNNING' && 'Analysis in progress — this takes about 30–60 seconds.'}
          {status === 'FAILED' && 'Analysis failed.'}
        </p>
      </div>

      {(status === 'FAILED') && (
        <button
          onClick={reset}
          className="px-5 py-2 rounded-lg border border-border text-sm hover:bg-muted transition"
        >
          ← Try again
        </button>
      )}
    </div>
  );
}
