import { clearSessionToken } from './session';
import { useReportsStore } from '@/store/useReportsStore';
import { useAnalysisStore } from '@/store/useAnalysisStore';

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

function normalizeCallbackUrl(callbackURL?: string): string {
  if (!callbackURL || !callbackURL.startsWith('/')) {
    return '/dashboard';
  }

  return callbackURL;
}

export function signInWithGithub(callbackURL?: string): void {
  if (!isBrowser()) {
    return;
  }

  const redirectTo = normalizeCallbackUrl(callbackURL);
  window.location.assign(`/api/auth/github/start?callbackURL=${encodeURIComponent(redirectTo)}`);
}

export async function signOut(): Promise<void> {
  try {
    // POST to the Next.js route handler which clears the httpOnly cookie
    // and proxies the session invalidation to the Express backend.
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
  } catch {
    // Clear the local token cache even if the request failed.
  } finally {
    clearSessionToken();
    // Clear persisted store state so the next user doesn't see stale data
    useReportsStore.getState().reset();
    useAnalysisStore.getState().reset();
    if (isBrowser()) {
      window.location.assign('/login');
    }
  }
}
