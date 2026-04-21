import type { GithubTree } from 'shared';

const CODE_EXTENSIONS = new Set([
  '.ts', '.tsx', '.js', '.jsx', '.py', '.java', '.go', '.rs', '.cpp', '.c',
  '.cs', '.php', '.rb', '.swift', '.kt', '.scala', '.r', '.m', '.sh',
]);

export interface ComplexityResult {
  complexityScore: number;
  topComplexFiles: string[];
  languageBreakdown: Record<string, number>;
  totalFiles: number;
}

/**
 * Analyse repository file structure complexity.
 * Penalises large files, deep directory trees, polyglot repos, and huge file counts.
 */
export function analyzeComplexity(
  tree: GithubTree,
  languageBreakdown: Record<string, number>,
): ComplexityResult {
  const blobs = tree.tree.filter((e) => e.type === 'blob');
  const totalFiles = blobs.length;

  // Files estimated >500 lines (rough: 500 lines × ~50 bytes avg = 25 000 bytes)
  const LARGE_FILE_BYTES = 25_000;
  const largeFiles = blobs.filter((e) => (e.size ?? 0) > LARGE_FILE_BYTES);

  // Top complex files — largest blobs that are code files
  const topComplexFiles = blobs
    .filter((e) => {
      const ext = `.${e.path.split('.').pop() ?? ''}`;
      return CODE_EXTENSIONS.has(ext);
    })
    .sort((a, b) => (b.size ?? 0) - (a.size ?? 0))
    .slice(0, 10)
    .map((e) => e.path);

  // Deep directories (depth > 5)
  const deepDirs = new Set<string>();
  for (const entry of tree.tree) {
    const depth = entry.path.split('/').length;
    if (depth > 5 && entry.type === 'tree') {
      deepDirs.add(entry.path);
    }
  }

  // Penalty calculation
  let penalty = 0;
  penalty += Math.min(largeFiles.length * 5, 40);
  penalty += Math.min(deepDirs.size * 3, 20);
  penalty += Object.keys(languageBreakdown).length > 5 ? 10 : 0;
  penalty += totalFiles > 1000 ? 5 : 0;

  const complexityScore = Math.max(0, Math.min(100, 100 - penalty));

  return {
    complexityScore,
    topComplexFiles,
    languageBreakdown,
    totalFiles,
  };
}
