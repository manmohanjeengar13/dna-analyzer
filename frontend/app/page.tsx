'use client';

import Link from 'next/link';
import { Activity, GitCommit, ShieldAlert, Zap } from 'lucide-react';

const features = [
  {
    icon: Activity,
    title: 'Complexity Analysis',
    description: 'Measure file size, directory depth, and language polyglot sprawl.',
  },
  {
    icon: GitCommit,
    title: 'Commit Patterns',
    description: 'Velocity, hygiene, bus factor, burnout signals and activity heatmaps.',
  },
  {
    icon: ShieldAlert,
    title: 'Risk Areas',
    description: 'High-churn files, single-owner hotspots, staleness, and missing lockfiles.',
  },
  {
    icon: Zap,
    title: 'Health Score',
    description: 'A weighted A–F grade synthesising all dimensions into one clear metric.',
  },
];

function StaticGauge() {
  const score = 74;
  const r = 70;
  const cx = 90;
  const cy = 90;
  const circumference = Math.PI * r;
  const dash = (score / 100) * circumference;
  return (
    <div className="flex flex-col items-center gap-2">
      <svg width="180" height="100" viewBox="0 0 180 100">
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#e2e8f0"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d={`M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`}
          fill="none"
          stroke="#3b82f6"
          strokeWidth="12"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
        />
        <text x={cx} y={cy - 10} textAnchor="middle" className="fill-foreground" fontSize="28" fontWeight="bold">74</text>
        <text x={cx} y={cy + 10} textAnchor="middle" fill="#64748b" fontSize="13">/ 100</text>
      </svg>
      <span className="text-2xl font-bold text-blue-500">Grade B</span>
      <p className="text-xs text-muted-foreground">Sample preview</p>
    </div>
  );
}

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-950 via-slate-900 to-slate-800 text-white">
      {/* Nav */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <span className="text-xl font-bold tracking-tight">🧬 DNA Analyzer</span>
        <div className="flex gap-3">
          <Link href="/login" className="px-4 py-2 text-sm rounded-md bg-white/10 hover:bg-white/20 transition">
            Sign in
          </Link>
          <Link href="/login" className="px-4 py-2 text-sm rounded-md bg-blue-600 hover:bg-blue-500 transition font-medium">
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-8 pt-24 pb-16 text-center">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm mb-6">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-pulse" />
          Free for public repositories
        </div>
        <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight mb-6 bg-gradient-to-r from-white to-slate-400 bg-clip-text text-transparent">
          Decode Your<br />Codebase's DNA
        </h1>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto mb-10">
          Paste a GitHub URL and get a deep report covering complexity, commit behaviour,
          risk areas, developer patterns, and a single health score — in under 60 seconds.
        </p>
        <div className="flex gap-4 justify-center flex-wrap">
          <Link
            href="/login"
            className="px-6 py-3 rounded-lg bg-blue-600 hover:bg-blue-500 font-semibold transition text-base"
          >
            Start Analyzing →
          </Link>
          <a
            href="https://github.com"
            target="_blank"
            rel="noreferrer"
            className="px-6 py-3 rounded-lg bg-white/10 hover:bg-white/20 font-semibold transition text-base"
          >
            View on GitHub
          </a>
        </div>
      </section>

      {/* Feature cards */}
      <section className="max-w-5xl mx-auto px-8 py-16 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {features.map(({ icon: Icon, title, description }) => (
          <div key={title} className="rounded-xl border border-white/10 bg-white/5 p-5 hover:bg-white/10 transition">
            <div className="w-10 h-10 rounded-lg bg-blue-600/20 flex items-center justify-center mb-3">
              <Icon className="w-5 h-5 text-blue-400" />
            </div>
            <h3 className="font-semibold mb-1">{title}</h3>
            <p className="text-sm text-slate-400">{description}</p>
          </div>
        ))}
      </section>

      {/* Sample gauge preview */}
      <section className="max-w-sm mx-auto px-8 py-8 text-center">
        <p className="text-sm text-slate-400 mb-4 uppercase tracking-wider font-medium">Sample output</p>
        <div className="rounded-2xl border border-white/10 bg-white/5 p-8">
          <StaticGauge />
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-10 text-slate-500 text-sm border-t border-white/10 mt-10">
        Built with Next.js · Express · Octokit · Prisma
      </footer>
    </div>
  );
}
