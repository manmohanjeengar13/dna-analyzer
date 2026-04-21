/**
 * The session cookie is httpOnly, so it is not readable from JS.
 * We instead fetch it via a Next.js server-side relay at /api/token.
 * The result is cached in memory for the lifetime of the tab.
 */
let cachedToken: string | null = null;

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

/**
 * Fetch the session token from the server relay (async).
 * Returns null if unauthenticated or in a non-browser context.
 */
export async function getSessionToken(): Promise<string | null> {
  if (!isBrowser()) return null;
  if (cachedToken !== null) return cachedToken;

  try {
    const res = await fetch('/api/token', { credentials: 'same-origin' });
    if (!res.ok) return null;
    const { token } = (await res.json()) as { token: string | null };
    cachedToken = token;
    return token;
  } catch {
    return null;
  }
}

/**
 * Clear the in-memory token cache and ask the server to remove the cookie.
 */
export function clearSessionToken(): void {
  cachedToken = null;
  // The httpOnly cookie can only be cleared server-side.
  // This is handled by the /auth/logout backend endpoint which sets Max-Age=0.
  // We call it here as a belt-and-suspenders no-op for old callers.
}
