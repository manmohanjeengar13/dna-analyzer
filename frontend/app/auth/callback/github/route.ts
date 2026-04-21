import { cookies } from 'next/headers';
import { NextRequest, NextResponse } from 'next/server';

const STATE_COOKIE = 'dna_github_oauth_state';
const REDIRECT_COOKIE = 'dna_post_auth_redirect';
const SESSION_COOKIE = 'dna_session_token';

type GithubProfile = {
  login: string;
  name: string | null;
  avatar_url: string | null;
  email: string | null;
};

type GithubEmail = {
  email: string;
  primary: boolean;
  verified: boolean;
};

function getAppUrl(request: NextRequest): string {
  return process.env.NEXT_PUBLIC_APP_URL ?? request.nextUrl.origin;
}

function getApiUrl(): string {
  return process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
}

function isConfigured(value: string | undefined): value is string {
  return Boolean(value && !value.startsWith('your_'));
}

function consumeCookie(response: NextResponse, name: string): void {
  response.cookies.set(name, '', {
    path: '/',
    maxAge: 0,
  });
}

function loginRedirect(request: NextRequest, code: string): NextResponse {
  return NextResponse.redirect(new URL(`/login?error=${code}`, getAppUrl(request)));
}

export async function GET(request: NextRequest): Promise<NextResponse> {
  const clientId = process.env.GITHUB_CLIENT_ID;
  const clientSecret = process.env.GITHUB_CLIENT_SECRET;

  if (!isConfigured(clientId) || !isConfigured(clientSecret)) {
    return loginRedirect(request, 'github_config');
  }

  const code = request.nextUrl.searchParams.get('code');
  const state = request.nextUrl.searchParams.get('state');
  const cookieStore = await cookies();
  const expectedState = cookieStore.get(STATE_COOKIE)?.value;
  const finalRedirect = cookieStore.get(REDIRECT_COOKIE)?.value ?? '/dashboard';

  if (!code || !state || !expectedState || state !== expectedState) {
    const response = loginRedirect(request, 'oauth_state');
    consumeCookie(response, STATE_COOKIE);
    consumeCookie(response, REDIRECT_COOKIE);
    return response;
  }

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: `${getAppUrl(request)}/auth/callback/github`,
      state,
    }),
    cache: 'no-store',
  });

  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
  };

  if (!tokenResponse.ok || !tokenData.access_token) {
    return loginRedirect(request, 'github_access_token');
  }

  const accessToken = tokenData.access_token;
  const githubHeaders = {
    Accept: 'application/vnd.github+json',
    Authorization: `Bearer ${accessToken}`,
    'User-Agent': 'project-dna-analyzer',
  };

  const [profileResponse, emailsResponse] = await Promise.all([
    fetch('https://api.github.com/user', {
      headers: githubHeaders,
      cache: 'no-store',
    }),
    fetch('https://api.github.com/user/emails', {
      headers: githubHeaders,
      cache: 'no-store',
    }),
  ]);

  if (!profileResponse.ok) {
    return loginRedirect(request, 'github_profile');
  }

  const profile = (await profileResponse.json()) as GithubProfile;
  const emails = emailsResponse.ok ? ((await emailsResponse.json()) as GithubEmail[]) : [];
  const email =
    profile.email ??
    emails.find((entry) => entry.primary && entry.verified)?.email ??
    emails.find((entry) => entry.verified)?.email ??
    emails[0]?.email;

  if (!email) {
    return loginRedirect(request, 'github_email');
  }

  const backendResponse = await fetch(`${getApiUrl()}/auth/github/callback`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      githubLogin: profile.login,
      email,
      name: profile.name ?? profile.login,
      avatarUrl: profile.avatar_url ?? '',
      githubToken: accessToken,
    }),
    cache: 'no-store',
  });

  const backendPayload = (await backendResponse.json()) as {
    data?: { token?: string };
  };

  if (!backendResponse.ok || !backendPayload.data?.token) {
    return loginRedirect(request, 'backend_auth');
  }

  const response = NextResponse.redirect(new URL(finalRedirect, getAppUrl(request)));
  response.cookies.set(SESSION_COOKIE, backendPayload.data.token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 60 * 60 * 24 * 30,
  });
  consumeCookie(response, STATE_COOKIE);
  consumeCookie(response, REDIRECT_COOKIE);

  return response;
}
