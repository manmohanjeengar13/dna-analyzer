import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SESSION_COOKIE = 'dna_session_token';

/**
 * POST /api/auth/logout
 * Clears the httpOnly session cookie server-side, then proxies the logout
 * request to the backend so the DB session is also invalidated.
 */
export async function POST(request: Request): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  // Proxy logout to Express backend (best-effort — don't fail if backend is down)
  if (token) {
    try {
      await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000'}/auth/logout`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      });
    } catch {
      // Backend unavailable — still clear the cookie client-side
    }
  }

  const response = NextResponse.json({ loggedOut: true });
  response.cookies.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  });

  return response;
}
