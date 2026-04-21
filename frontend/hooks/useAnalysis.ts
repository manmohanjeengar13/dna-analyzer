'use client';

import { useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { useAnalysisStore } from '@/store/useAnalysisStore';
import type { ApiResponse, AnalysisProgress } from 'shared';

const POLL_INTERVAL_MS = 3000;

export function useAnalysis() {
  const router = useRouter();
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const { jobId, status, progress, currentStep, error, startJob, updateProgress, reset } =
    useAnalysisStore();

  const stopPolling = useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  /** Submit a repository URL for analysis. */
  const submitRepo = useCallback(
    async (repoUrl: string): Promise<void> => {
      try {
        const { data } = await api.post<ApiResponse<{ jobId: string; status: string }>>(
          '/analyze',
          { repoUrl },
        );
        if (!data.data?.jobId) throw new Error('No job ID returned');
        startJob(data.data.jobId);
        toast.success('Analysis started!');
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : 'Failed to start analysis';
        toast.error(msg);
        throw err;
      }
    },
    [startJob],
  );

  /** Poll job progress every 3 seconds. */
  const pollJob = useCallback(
    (id: string) => {
      stopPolling();
      intervalRef.current = setInterval(async () => {
        try {
          const { data } = await api.get<ApiResponse<AnalysisProgress>>(`/analyze/${id}`);
          const progress = data.data;
          if (!progress) return;

          updateProgress(progress);

          if (progress.status === 'COMPLETED' && progress.reportId) {
            stopPolling();
            toast.success('Analysis complete!');
            router.push(`/reports/${progress.reportId}`);
          } else if (progress.status === 'FAILED') {
            stopPolling();
            toast.error(`Analysis failed: ${progress.errorMsg ?? 'Unknown error'}`);
          }
        } catch {
          // Network blip — keep polling
        }
      }, POLL_INTERVAL_MS);
    },
    [stopPolling, updateProgress, router],
  );

  // Auto-start polling if we have an active job on mount
  useEffect(() => {
    if (jobId && (status === 'PENDING' || status === 'RUNNING')) {
      pollJob(jobId);
    }
    return stopPolling;
  }, [jobId, status, pollJob, stopPolling]);

  return { submitRepo, pollJob, stopPolling, reset, jobId, status, progress, currentStep, error };
}
