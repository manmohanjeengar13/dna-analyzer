import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

const SESSION_COOKIE = 'dna_session_token';

/**
 * GET /api/token
 * Server-side relay: reads the httpOnly session cookie and returns the token
 * as JSON so the client-side axios interceptor can attach it as a Bearer header.
 *
 * This route is intentionally lightweight — it only reads a cookie that is
 * already scoped to this origin, so it does not broaden the attack surface.
 */
export async function GET(): Promise<NextResponse> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value ?? null;
  return NextResponse.json({ token });
}
