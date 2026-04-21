import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { JobStatus, AnalysisProgress } from 'shared';

interface AnalysisState {
  jobId: string | null;
  status: JobStatus | null;
  progress: number;
  currentStep: string;
  reportId: string | null;
  error: string | null;
}

interface AnalysisActions {
  startJob: (jobId: string) => void;
  updateProgress: (progress: AnalysisProgress) => void;
  completeJob: (reportId: string) => void;
  failJob: (error: string) => void;
  reset: () => void;
}

const initialState: AnalysisState = {
  jobId: null,
  status: null,
  progress: 0,
  currentStep: '',
  reportId: null,
  error: null,
};

export const useAnalysisStore = create<AnalysisState & AnalysisActions>()(
  persist(
    (set) => ({
      ...initialState,

      startJob: (jobId) =>
        set({ jobId, status: 'PENDING', progress: 0, currentStep: 'Queued', error: null, reportId: null }),

      updateProgress: (data) =>
        set({
          status: data.status,
          progress: data.progress,
          currentStep: data.currentStep,
          reportId: data.reportId ?? null,
          error: data.errorMsg ?? null,
        }),

      completeJob: (reportId) =>
        set({ status: 'COMPLETED', progress: 100, currentStep: 'Complete', reportId }),

      failJob: (error) =>
        set({ status: 'FAILED', error }),

      reset: () => set(initialState),
    }),
    {
      name: 'dna-analysis',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? sessionStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} }
      ),
    },
  ),
);
