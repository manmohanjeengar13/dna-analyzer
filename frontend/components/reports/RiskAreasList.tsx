'use client';

import { useState } from 'react';
import { ChevronDown, ChevronRight, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { RiskArea, RiskSeverity } from 'shared';

interface Props {
  riskAreas: RiskArea[];
}

const severityConfig: Record<RiskSeverity, { label: string; classes: string }> = {
  CRITICAL: { label: 'Critical', classes: 'bg-red-100 text-red-700 border-red-200' },
  HIGH:     { label: 'High',     classes: 'bg-orange-100 text-orange-700 border-orange-200' },
  MEDIUM:   { label: 'Medium',   classes: 'bg-yellow-100 text-yellow-700 border-yellow-200' },
  LOW:      { label: 'Low',      classes: 'bg-green-100 text-green-700 border-green-200' },
};

function RiskItem({ area }: { area: RiskArea }) {
  const [open, setOpen] = useState(false);
  const cfg = severityConfig[area.severity];

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-3 w-full px-4 py-3 text-left hover:bg-muted/50 transition"
      >
        {open ? <ChevronDown className="w-4 h-4 shrink-0" /> : <ChevronRight className="w-4 h-4 shrink-0" />}
        <span className="flex-1 text-sm font-medium truncate font-mono">{area.file}</span>
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${cfg.classes}`}>
          {cfg.label}
        </span>
      </button>
      {open && (
        <div className="px-4 pb-4 pt-1 bg-muted/30 space-y-1">
          <p className="text-sm text-foreground">{area.reason}</p>
          <p className="text-xs text-muted-foreground font-mono">{area.metric}</p>
        </div>
      )}
    </div>
  );
}

export default function RiskAreasList({ riskAreas }: Props) {
  if (riskAreas.length === 0) {
    return (
      <div className="flex items-center gap-2 text-green-600 py-6">
        <ShieldCheck className="w-5 h-5" />
        <span className="text-sm font-medium">No significant risk areas detected.</span>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 mb-4">
        <ShieldAlert className="w-4 h-4 text-muted-foreground" />
        <span className="text-sm text-muted-foreground">{riskAreas.length} risk area(s) identified</span>
      </div>
      {riskAreas.map((area, i) => (
        <RiskItem key={i} area={area} />
      ))}
    </div>
  );
}
