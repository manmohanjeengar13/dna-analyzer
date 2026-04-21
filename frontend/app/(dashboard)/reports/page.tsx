'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Trash2, ExternalLink } from 'lucide-react';
import { useReports } from '@/hooks/useReports';
import { formatDate, gradeToVariant } from '@/lib/utils';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import ConfirmDialog from '@/components/shared/ConfirmDialog';

type Sort = 'createdAt_desc' | 'createdAt_asc' | 'healthScore_desc' | 'healthScore_asc';

export default function ReportsPage() {
  const { fetchReports, deleteReport, reports, pagination, isLoading } = useReports();
  const [sort, setSort] = useState<Sort>('createdAt_desc');
  const [page, setPage] = useState(1);

  useEffect(() => {
    fetchReports(page, sort);
  }, [fetchReports, page, sort]);

  const handleSortChange = (s: Sort) => {
    setSort(s);
    setPage(1);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-2xl font-bold">Reports</h2>
        <div className="flex items-center gap-3">
          <select
            value={sort}
            onChange={(e) => handleSortChange(e.target.value as Sort)}
            className="px-3 py-1.5 rounded-md border border-border bg-background text-sm focus:outline-none"
          >
            <option value="createdAt_desc">Newest first</option>
            <option value="createdAt_asc">Oldest first</option>
            <option value="healthScore_desc">Highest score</option>
            <option value="healthScore_asc">Lowest score</option>
          </select>
          <Link
            href="/analyze"
            className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition"
          >
            + New Analysis
          </Link>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : reports.length === 0 ? (
        <EmptyState />
      ) : (
        <>
          <div className="rounded-xl border border-border overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-muted/50">
                <tr className="text-xs text-muted-foreground uppercase tracking-wide border-b border-border">
                  <th className="text-left px-4 py-3 font-medium">Repository</th>
                  <th className="text-left px-4 py-3 font-medium">Date</th>
                  <th className="text-right px-4 py-3 font-medium">Score</th>
                  <th className="text-center px-4 py-3 font-medium">Grade</th>
                  <th className="text-right px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id} className="border-b border-border hover:bg-muted/30 transition last:border-0">
                    <td className="px-4 py-3">
                      <Link href={`/reports/${report.id}`} className="font-medium hover:text-primary transition">
                        {report.repoOwner}/{report.repoName}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{formatDate(report.createdAt)}</td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold">
                      {Math.round(report.healthScore)}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${gradeToVariant(report.grade)}`}>
                        {report.grade}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Link
                          href={`/reports/${report.id}`}
                          className="p-1.5 rounded hover:bg-muted transition"
                          title="View report"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </Link>
                        <ConfirmDialog
                          title="Delete report?"
                          description={`This will permanently delete the report for ${report.repoOwner}/${report.repoName}. This action cannot be undone.`}
                          onConfirm={() => deleteReport(report.id)}
                        >
                          <button className="p-1.5 rounded hover:bg-muted text-muted-foreground hover:text-destructive transition">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </ConfirmDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {pagination.total > 10 && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-muted-foreground">
                Page {page} of {Math.ceil(pagination.total / 10)} · {pagination.total} reports
              </span>
              <div className="flex gap-2">
                <button
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded border border-border hover:bg-muted transition disabled:opacity-50"
                >
                  ← Prev
                </button>
                <button
                  onClick={() => setPage((p) => p + 1)}
                  disabled={!pagination.hasMore}
                  className="px-3 py-1.5 rounded border border-border hover:bg-muted transition disabled:opacity-50"
                >
                  Next →
                </button>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
