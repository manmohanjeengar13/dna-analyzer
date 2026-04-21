'use client';

import { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Printer, ArrowLeft, Users, Bus } from 'lucide-react';
import type { Report } from 'shared';
import { formatDate } from '@/lib/utils';

import HealthScoreGauge from './HealthScoreGauge';
import SubScoreCards from './SubScoreCards';
import RiskAreasList from './RiskAreasList';
import ActivityGrid from './ActivityGrid';
import DeveloperInsights from './DeveloperInsights';
import ContributorMatrix from './ContributorMatrix';
import LanguageBreakdown from './LanguageBreakdown';
import ComplexityFileList from './ComplexityFileList';

interface Props {
  report: Report & { rawData?: unknown };
}

type Tab = 'overview' | 'commits' | 'risk' | 'contributors' | 'raw';

const TABS: { id: Tab; label: string }[] = [
  { id: 'overview',      label: 'Overview' },
  { id: 'commits',       label: 'Commits' },
  { id: 'risk',          label: 'Risk' },
  { id: 'contributors',  label: 'Contributors' },
  { id: 'raw',           label: 'Raw Data' },
];

export default function DNAReportFull({ report }: Props) {
  const [tab, setTab] = useState<Tab>('overview');

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3 no-print">
        <Link href="/reports" className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition">
          <ArrowLeft className="w-4 h-4" /> Back to Reports
        </Link>
        <button
          onClick={() => window.print()}
          className="flex items-center gap-2 px-3 py-1.5 rounded-md border border-border text-sm hover:bg-muted transition"
        >
          <Printer className="w-4 h-4" /> Download / Print
        </button>
      </div>

      {/* Repo info */}
      <div className="rounded-xl border border-border bg-card p-5">
        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <h1 className="text-xl font-bold">{report.repoOwner}/{report.repoName}</h1>
            <a
              href={report.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-1 text-sm text-primary hover:underline mt-1"
            >
              {report.repoUrl} <ExternalLink className="w-3 h-3" />
            </a>
            <p className="text-xs text-muted-foreground mt-2">Analyzed {formatDate(report.createdAt)}</p>
          </div>
          <HealthScoreGauge score={report.healthScore} grade={report.grade} size={160} />
        </div>

        {/* Summary */}
        <p className="mt-4 text-sm text-muted-foreground bg-muted/50 rounded-lg px-4 py-3 leading-relaxed">
          {report.summary}
        </p>

        {/* Bus factor callout */}
        <div className="mt-4 flex items-center gap-2 text-sm">
          <Bus className="w-4 h-4 text-muted-foreground" />
          <span className="text-muted-foreground">Bus factor:</span>
          <span className={`font-semibold ${report.busFactor <= 2 ? 'text-red-500' : report.busFactor <= 4 ? 'text-yellow-500' : 'text-green-500'}`}>
            {report.busFactor}
          </span>
          {report.busFactor <= 2 && (
            <span className="text-xs text-red-500">(high risk — few people own most of the code)</span>
          )}
        </div>
      </div>

      {/* Sub-score cards */}
      <SubScoreCards subScores={report.subScores} />

      {/* Tabs */}
      <div className="border-b border-border no-print">
        <nav className="flex gap-1 overflow-x-auto">
          {TABS.map(({ id, label }) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              className={`px-4 py-2.5 text-sm font-medium whitespace-nowrap border-b-2 -mb-px transition ${
                tab === id
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab content */}
      <div className="print-full">
        {tab === 'overview' && (
          <div className="space-y-6">
            <LanguageBreakdown languages={report.languageBreakdown} />
            <ComplexityFileList files={report.topComplexFiles} />
          </div>
        )}

        {tab === 'commits' && (
          <div className="space-y-6">
            <ActivityGrid heatmap={report.activityHeatmap} />
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground mb-1">Commit Score</p>
                <p className="text-3xl font-bold">{report.subScores.commits}</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground mb-1">Velocity Score</p>
                <p className="text-3xl font-bold">{report.subScores.velocity}</p>
              </div>
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-xs text-muted-foreground mb-1">Bus Factor</p>
                <p className="text-3xl font-bold">{report.busFactor}</p>
              </div>
            </div>
          </div>
        )}

        {tab === 'risk' && (
          <div className="space-y-6">
            <div className="flex items-center gap-3 p-4 rounded-xl border border-border bg-card">
              <div>
                <p className="text-xs text-muted-foreground mb-1">Risk Score</p>
                <p className={`text-3xl font-bold ${report.subScores.risk > 60 ? 'text-red-500' : report.subScores.risk > 40 ? 'text-yellow-500' : 'text-green-500'}`}>
                  {report.subScores.risk}
                </p>
              </div>
              <p className="text-xs text-muted-foreground ml-4">(Higher = more risk)</p>
            </div>
            <RiskAreasList riskAreas={report.riskAreas} />
          </div>
        )}

        {tab === 'contributors' && (
          <div className="space-y-6">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Users className="w-4 h-4" />
              {report.contributorInsights.length} contributor(s) analysed
            </div>
            <ContributorMatrix contributors={report.contributorInsights} />
            <DeveloperInsights contributors={report.contributorInsights} />
          </div>
        )}

        {tab === 'raw' && (
          <div className="rounded-xl border border-border bg-muted/30 p-4 overflow-auto max-h-[600px]">
            <pre className="text-xs font-mono whitespace-pre-wrap break-all leading-relaxed">
              {JSON.stringify(report.rawData ?? report, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
