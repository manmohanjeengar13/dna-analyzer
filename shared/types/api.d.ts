/**
 * Generic API response wrapper used by all endpoints.
 */
export interface ApiResponse<T> {
    data: T | null;
    error: string | null;
    meta?: Record<string, unknown>;
}
/**
 * Paginated list response.
 */
export interface PaginatedResponse<T> {
    data: T[];
    total: number;
    page: number;
    limit: number;
    hasMore: boolean;
}
/**
 * Structured API error returned to clients.
 */
export interface ApiError {
    message: string;
    code: string;
    field?: string;
}
//# sourceMappingURL=api.d.ts.map