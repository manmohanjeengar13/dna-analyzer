import { z } from 'zod';

/** Pagination query parameters. */
export const paginationSchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(50).default(10),
  sort: z.enum(['createdAt_desc', 'createdAt_asc', 'healthScore_desc', 'healthScore_asc']).default('createdAt_desc'),
});

/** Route param with a single `id`. */
export const idParamSchema = z.object({
  id: z.string().cuid('Invalid ID format'),
});

/** Route param with a `jobId`. */
export const jobIdParamSchema = z.object({
  jobId: z.string().cuid('Invalid job ID format'),
});

export type PaginationQuery = z.infer<typeof paginationSchema>;
