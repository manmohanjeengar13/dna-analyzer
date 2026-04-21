'use client';

import { useState, useRef, useEffect } from 'react';
import { useGithubSearch } from '@/hooks/useGithubSearch';
import { Search } from 'lucide-react';
import type { GithubRepo } from 'shared';

interface Props {
  onSelect: (url: string) => void;
  placeholder?: string;
}

export default function RepoSearchInput({ onSelect, placeholder = 'Search your repos or paste a URL…' }: Props) {
  const [value, setValue] = useState('');
  const [showDropdown, setShowDropdown] = useState(false);
  const { search, results, isSearching, clearResults } = useGithubSearch();
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setValue(v);
    if (!v.startsWith('https://')) {
      search(v);
      setShowDropdown(true);
    } else {
      clearResults();
      setShowDropdown(false);
    }
  };

  const handleSelect = (repo: GithubRepo) => {
    setValue(repo.url);
    onSelect(repo.url);
    setShowDropdown(false);
    clearResults();
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input
          value={value}
          onChange={handleChange}
          onFocus={() => results.length > 0 && setShowDropdown(true)}
          placeholder={placeholder}
          className="w-full pl-9 pr-4 py-3 rounded-lg border border-border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary"
        />
        {isSearching && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-muted border-t-primary rounded-full animate-spin" />
        )}
      </div>

      {showDropdown && results.length > 0 && (
        <div className="absolute z-30 mt-1 w-full bg-card border border-border rounded-lg shadow-lg overflow-hidden">
          {results.map((repo) => (
            <button
              key={repo.id}
              type="button"
              onClick={() => handleSelect(repo)}
              className="flex items-start gap-3 w-full px-4 py-3 text-left hover:bg-muted transition text-sm border-b border-border last:border-0"
            >
              <div className="flex-1 min-w-0">
                <p className="font-medium truncate">{repo.fullName}</p>
                {repo.description && (
                  <p className="text-xs text-muted-foreground truncate">{repo.description}</p>
                )}
              </div>
              {repo.language && (
                <span className="text-xs text-muted-foreground shrink-0">{repo.language}</span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
