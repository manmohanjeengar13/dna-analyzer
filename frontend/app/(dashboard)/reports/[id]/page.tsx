'use client';

import { useEffect } from 'react';
import { useParams } from 'next/navigation';
import { useReports } from '@/hooks/useReports';
import DNAReportFull from '@/components/reports/DNAReportFull';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import EmptyState from '@/components/shared/EmptyState';

export default function ReportDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { fetchReport, currentReport, isLoading } = useReports();

  useEffect(() => {
    if (id) fetchReport(id);
  }, [id, fetchReport]);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-32">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!currentReport) {
    return (
      <EmptyState
        title="Report not found"
        description="This report may have been deleted or you don't have access."
        actionLabel="Back to Reports"
        actionHref="/reports"
      />
    );
  }

  return <DNAReportFull report={currentReport as any} />;
}
