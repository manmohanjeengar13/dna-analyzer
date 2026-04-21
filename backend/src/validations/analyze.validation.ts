import { z } from 'zod';

/** Validates a GitHub repository URL in the body of POST /analyze. */
export const analyzeBodySchema = z.object({
  repoUrl: z
    .string()
    .url('Must be a valid URL')
    .refine(
      (url) => /^https:\/\/github\.com\/[^/]+\/[^/]+/.test(url),
      { message: 'Must be a valid GitHub repository URL (https://github.com/owner/repo)' },
    ),
});

export type AnalyzeBody = z.infer<typeof analyzeBodySchema>;
