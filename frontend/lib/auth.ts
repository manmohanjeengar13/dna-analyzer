import api from './axios';
import { clearSessionToken } from './session';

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
    await api.post('/auth/logout');
  } catch {
    // Clear the local session even if the backend session is already gone.
  } finally {
    clearSessionToken();
    if (isBrowser()) {
      window.location.assign('/login');
    }
  }
}
