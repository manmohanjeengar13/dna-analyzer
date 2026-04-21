'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { Activity, FileText, GitBranch } from 'lucide-react';
import { useReports } from '@/hooks/useReports';
import { formatDate, gradeToVariant } from '@/lib/utils';
import EmptyState from '@/components/shared/EmptyState';
import LoadingSpinner from '@/components/shared/LoadingSpinner';

export default function DashboardPage() {
  const { fetchReports, reports, pagination, isLoading } = useReports();

  useEffect(() => {
    fetchReports(1);
  }, [fetchReports]);

  const avgHealth = reports.length
    ? Math.round(reports.reduce((s, r) => s + r.healthScore, 0) / reports.length)
    : 0;

  const stats = [
    { label: 'Total Reports', value: pagination.total, icon: FileText },
    { label: 'Avg Health Score', value: reports.length ? avgHealth : '—', icon: Activity },
    { label: 'Repos Analyzed', value: new Set(reports.map((r) => r.repoUrl)).size, icon: GitBranch },
  ];

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div>
        <h2 className="text-2xl font-bold mb-1">Welcome back 👋</h2>
        <p className="text-muted-foreground text-sm">Here's an overview of your repository analyses.</p>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-border bg-card p-5">
            <div className="flex items-center gap-2 mb-2 text-muted-foreground">
              <Icon className="w-4 h-4" />
              <span className="text-xs uppercase tracking-wide font-medium">{label}</span>
            </div>
            <p className="text-3xl font-bold">{value}</p>
          </div>
        ))}
      </div>

      {/* Quick analyze */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="font-semibold mb-3">Quick Analyze</h3>
        <Link
          href="/analyze"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:opacity-90 transition text-sm"
        >
          🧬 Start New Analysis
        </Link>
      </div>

      {/* Recent reports */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold">Recent Reports</h3>
          <Link href="/reports" className="text-xs text-primary hover:underline">View all →</Link>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-10">
            <LoadingSpinner size="lg" />
          </div>
        ) : reports.length === 0 ? (
          <EmptyState
            title="No reports yet"
            description="Analyze your first repository to get started."
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {reports.slice(0, 6).map((report) => (
              <Link
                key={report.id}
                href={`/reports/${report.id}`}
                className="rounded-xl border border-border bg-card p-4 hover:shadow-md hover:border-primary/50 transition space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-sm truncate">{report.repoOwner}/{report.repoName}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(report.createdAt)}</p>
                  </div>
                  <span className={`shrink-0 text-xs px-2 py-0.5 rounded-full border font-bold ${gradeToVariant(report.grade)}`}>
                    {report.grade}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full"
                      style={{ width: `${report.healthScore}%` }}
                    />
                  </div>
                  <span className="text-xs font-semibold tabular-nums">{Math.round(report.healthScore)}</span>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
