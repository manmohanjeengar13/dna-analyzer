'use client';

import { usePathname } from 'next/navigation';

const titles: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/analyze': 'Analyze Repository',
  '/reports': 'Reports',
};

export default function Navbar() {
  const pathname = usePathname();
  const base = '/' + pathname.split('/')[1];
  const title = titles[base] ?? 'DNA Analyzer';

  return (
    <header className="h-14 border-b border-border bg-card px-6 flex items-center justify-between flex-shrink-0">
      <h1 className="text-base font-semibold">{title}</h1>
    </header>
  );
}
