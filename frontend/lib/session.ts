const SESSION_COOKIE = 'dna_session_token';

function isBrowser(): boolean {
  return typeof window !== 'undefined';
}

export function getSessionToken(): string | null {
  if (!isBrowser()) {
    return null;
  }

  const tokenFromCookie = document.cookie
    .split('; ')
    .find((entry) => entry.startsWith(`${SESSION_COOKIE}=`))
    ?.split('=')[1];

  return tokenFromCookie ? decodeURIComponent(tokenFromCookie) : null;
}

export function clearSessionToken(): void {
  if (!isBrowser()) {
    return;
  }

  document.cookie = `${SESSION_COOKIE}=; Max-Age=0; Path=/; SameSite=Lax`;
}
