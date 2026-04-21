'use client';

import { useEffect, useState } from 'react';
import { Github } from 'lucide-react';
import { signInWithGithub } from '@/lib/auth';
import { toast } from 'sonner';

export default function LoginPage() {
  const [loading, setLoading] = useState<'github' | 'google' | null>(null);
  const [redirectTo, setRedirectTo] = useState('/dashboard');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const error = params.get('error');
    const from = params.get('from');

    if (from && from.startsWith('/')) {
      setRedirectTo(from);
    }

    if (!error) {
      return;
    }

    const messages: Record<string, string> = {
      github_config: 'GitHub OAuth is not configured yet. Add your GitHub client ID and secret first.',
      oauth_state: 'Your sign-in session expired. Please try again.',
      github_access_token: 'GitHub did not return an access token. Check your OAuth app settings.',
      github_profile: 'GitHub sign-in succeeded, but profile lookup failed.',
      github_email: 'GitHub sign-in succeeded, but no verified email was available.',
      backend_auth: 'GitHub sign-in reached the app, but backend session creation failed.',
    };

    toast.error(messages[error] ?? 'Sign-in failed. Please try again.');
  }, []);

  const handleOAuth = async (provider: 'github' | 'google') => {
    setLoading(provider);
    try {
      if (provider === 'google') {
        toast.info('Google sign-in is not wired up yet. Use GitHub for now.');
        setLoading(null);
        return;
      }

      signInWithGithub(redirectTo);
    } catch {
      toast.error('Sign-in failed. Please try again.');
      setLoading(null);
    }
  };

  return (
    <div className="w-full max-w-md px-4">
      <div className="rounded-2xl border border-border bg-card shadow-xl p-8">
        <div className="text-center mb-8">
          <span className="text-4xl">🧬</span>
          <h1 className="text-2xl font-bold mt-3 mb-1">Sign in to DNA Analyzer</h1>
          <p className="text-sm text-muted-foreground">
            Connect your GitHub account to start analyzing repositories.
          </p>
        </div>

        <div className="flex flex-col gap-3">
          {/* Primary: GitHub */}
          <button
            onClick={() => handleOAuth('github')}
            disabled={!!loading}
            className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-lg bg-slate-900 text-white hover:bg-slate-800 font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading === 'github' ? (
              <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Github className="w-5 h-5" />
            )}
            Continue with GitHub
          </button>

          {/* Secondary: Google */}
          <button
            onClick={() => handleOAuth('google')}
            disabled={!!loading}
            className="flex items-center justify-center gap-3 w-full py-3 px-4 rounded-lg border border-border bg-background hover:bg-muted font-medium transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading === 'google' ? (
              <span className="w-5 h-5 border-2 border-muted-foreground/30 border-t-muted-foreground rounded-full animate-spin" />
            ) : (
              <svg className="w-5 h-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </button>
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          By signing in you agree to our terms of service.
        </p>
      </div>
    </div>
  );
}
