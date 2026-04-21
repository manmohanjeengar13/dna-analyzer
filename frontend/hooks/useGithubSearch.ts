'use client';

import { useState, useCallback, useRef } from 'react';
import api from '@/lib/axios';
import type { ApiResponse, GithubRepo } from 'shared';

const DEBOUNCE_MS = 300;

export function useGithubSearch() {
  const [results, setResults] = useState<GithubRepo[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const cache = useRef<Map<string, GithubRepo[]>>(new Map());
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const search = useCallback((query: string) => {
    if (timerRef.current) clearTimeout(timerRef.current);

    if (!query.trim()) {
      setResults([]);
      return;
    }

    timerRef.current = setTimeout(async () => {
      const cached = cache.current.get(query);
      if (cached) {
        setResults(cached);
        return;
      }

      setIsSearching(true);
      try {
        const { data } = await api.get<ApiResponse<GithubRepo[]>>('/github/search', {
          params: { q: query },
        });
        const repos = data.data ?? [];
        cache.current.set(query, repos);
        setResults(repos);
      } catch {
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    }, DEBOUNCE_MS);
  }, []);

  const clearResults = useCallback(() => setResults([]), []);

  return { search, clearResults, results, isSearching };
}
