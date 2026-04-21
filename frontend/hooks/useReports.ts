'use client';

import { useCallback } from 'react';
import { toast } from 'sonner';
import api from '@/lib/axios';
import { useReportsStore } from '@/store/useReportsStore';
import type { ApiResponse, PaginatedResponse, Report } from 'shared';

export function useReports() {
  const { setReports, setCurrentReport, appendReports, removeReport, setLoading, reports, currentReport, pagination, isLoading } =
    useReportsStore();

  /** Fetch a page of reports. */
  const fetchReports = useCallback(
    async (page = 1, sort = 'createdAt_desc', append = false) => {
      setLoading(true);
      try {
        const { data } = await api.get<PaginatedResponse<Report>>('/reports', {
          params: { page, limit: 10, sort },
        });
        if (append) {
          appendReports(data.data);
        } else {
          setReports(data.data, { page: data.page, total: data.total, hasMore: data.hasMore });
        }
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'Failed to load reports');
      } finally {
        setLoading(false);
      }
    },
    [setLoading, appendReports, setReports],
  );

  /** Fetch a single report by ID. */
  const fetchReport = useCallback(
    async (id: string) => {
      setLoading(true);
      try {
        const { data } = await api.get<ApiResponse<Report>>(`/reports/${id}`);
        if (data.data) setCurrentReport(data.data);
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'Failed to load report');
      } finally {
        setLoading(false);
      }
    },
    [setLoading, setCurrentReport],
  );

  /** Soft-delete a report. */
  const deleteReport = useCallback(
    async (id: string) => {
      try {
        await api.delete(`/reports/${id}`);
        removeReport(id);
        toast.success('Report deleted');
      } catch (err: unknown) {
        toast.error(err instanceof Error ? err.message : 'Failed to delete report');
        throw err;
      }
    },
    [removeReport],
  );

  return { fetchReports, fetchReport, deleteReport, reports, currentReport, pagination, isLoading };
}
