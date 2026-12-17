import { onRequestGet as getAuthConfig } from '../functions/api/auth/config';
import { onRequestPost as signUp } from '../functions/api/auth/signup';
import { onRequestPost as signIn } from '../functions/api/auth/signin';
import { onRequestPost as verifyEmail } from '../functions/api/auth/verify-email';
import { onRequestPost as googleOAuth } from '../functions/api/auth/oauth';
import { onRequestPost as passwordReset } from '../functions/api/auth/password-reset';

interface Env {
  ASSETS: { fetch(request: Request): Promise<Response> };
  SANDEEP_AUTH_BASE_URL: string;
  SANDEEP_AUTH_KEY: string;
  SANDEEP_AUTH_API_KEY: string;
  SANDEEP_AUTH_API_SECRET: string;
}

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);
    const context = { request, env };

    if (url.pathname === '/api/auth/config' && request.method === 'GET') return getAuthConfig({ env });
    if (url.pathname === '/api/auth/signup' && request.method === 'POST') return signUp(context);
    if (url.pathname === '/api/auth/signin' && request.method === 'POST') return signIn(context);
    if (url.pathname === '/api/auth/verify-email' && request.method === 'POST') return verifyEmail(context);
    if (url.pathname === '/api/auth/oauth' && request.method === 'POST') return googleOAuth(context);
    if (url.pathname === '/api/auth/password-reset' && request.method === 'POST') return passwordReset(context);
    if (url.pathname.startsWith('/api/')) return Response.json({ error: 'API route not found.' }, { status: 404 });

    return env.ASSETS.fetch(request);
  },
};
