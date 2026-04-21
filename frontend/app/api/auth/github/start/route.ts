import crypto from 'crypto';
import { NextRequest, NextResponse } from 'next/server';

const STATE_COOKIE = 'dna_github_oauth_state';
const REDIRECT_COOKIE = 'dna_post_auth_redirect';

function getAppUrl(request: NextRequest): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
}

function normalizeCallbackURL(value: string | null): string {
  if (!value || !value.startsWith('/')) {
    return '/dashboard';
  }

  return value;
}

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && !value.startsWith('your_'));
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;
  const appUrl = getAppUrl(request);

  if (!isConfigured(clientId) || !isConfigured(clientSecret)) {
    return NextResponse.redirect(new URL('/login?error=github_config', appUrl));
  }

  const state = crypto.randomUUID();
  const callbackURL = normalizeCallbackURL(request.nextUrl.searchParams.get('callbackURL'));

  const githubUrl = new URL('https://github.com/login/oauth/authorize');
  githubUrl.searchParams.set('client_id', clientId);
  githubUrl.searchParams.set('redirect_uri', `${appUrl}/auth/callback/github`);
  githubUrl.searchParams.set('scope', 'read:user user:email repo');
  githubUrl.searchParams.set('state', state);

  const response = NextResponse.redirect(githubUrl);
  response.cookies.set(STATE_COOKIE, state, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 10,
  });
  response.cookies.set(REDIRECT_COOKIE, callbackURL, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 10,
  });

  return response;
}
