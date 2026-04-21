import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Report } from 'shared';

interface Pagination {
  page: number;
  total: number;
  hasMore: boolean;
}

interface ReportsState {
  reports: Report[];
  currentReport: Report | null;
  pagination: Pagination;
  isLoading: boolean;
}

interface ReportsActions {
  setReports: (reports: Report[], pagination: Pagination) => void;
  setCurrentReport: (report: Report | null) => void;
  appendReports: (reports: Report[]) => void;
  removeReport: (id: string) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useReportsStore = create<ReportsState & ReportsActions>()(
  persist(
    (set) => ({
      reports: [],
      currentReport: null,
      pagination: { page: 1, total: 0, hasMore: false },
      isLoading: false,

      setReports: (reports, pagination) => set({ reports, pagination }),

      setCurrentReport: (report) => set({ currentReport: report }),

      appendReports: (newReports) =>
        set((state) => ({ reports: [...state.reports, ...newReports] })),

      removeReport: (id) =>
        set((state) => ({ reports: state.reports.filter((r) => r.id !== id) })),

      setLoading: (isLoading) => set({ isLoading }),

      reset: () =>
        set({ reports: [], currentReport: null, pagination: { page: 1, total: 0, hasMore: false }, isLoading: false }),
    }),
    {
      name: 'dna-reports',
      storage: createJSONStorage(() =>
        typeof window !== 'undefined' ? localStorage : { getItem: () => null, setItem: () => {}, removeItem: () => {} }
      ),
    },
  ),
);
