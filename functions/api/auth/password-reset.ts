interface Env { SANDEEP_AUTH_BASE_URL: string; SANDEEP_AUTH_API_KEY: string; SANDEEP_AUTH_API_SECRET: string }
interface Context { request: Request; env: Env }
export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.SANDEEP_AUTH_BASE_URL || !env.SANDEEP_AUTH_API_KEY || !env.SANDEEP_AUTH_API_SECRET) return Response.json({ error: 'Authentication service is not configured.' }, { status: 503 });
  let base: URL; try { base = new URL(env.SANDEEP_AUTH_BASE_URL); } catch { return Response.json({ error: 'Invalid auth base URL.' }, { status: 500 }); }
  if (base.protocol !== 'https:') return Response.json({ error: 'Configure Sandeep Auth with HTTPS.' }, { status: 503 });
  let body: { email?: unknown; continueUrl?: unknown }; try { body = await request.json(); } catch { return Response.json({ error: 'Invalid JSON.' }, { status: 400 }); }
  if (typeof body.email !== 'string' || !body.email.trim()) return Response.json({ error: 'A valid email address is required.' }, { status: 400 });
  const continueUrl = typeof body.continueUrl === 'string' ? body.continueUrl : new URL('/login', request.url).toString();
  try {
    const upstream = await fetch(new URL('/api/v1/auth/password-reset', base), { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-API-Key': env.SANDEEP_AUTH_API_KEY, 'X-API-Secret': env.SANDEEP_AUTH_API_SECRET }, body: JSON.stringify({ email: body.email.trim(), continueUrl }) });
    return new Response(await upstream.text(), { status: upstream.status, headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
  } catch { return Response.json({ error: 'Could not reach Sandeep Auth.' }, { status: 502 }); }
}
