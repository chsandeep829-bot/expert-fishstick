interface Env { SANDEEP_AUTH_BASE_URL: string; SANDEEP_AUTH_KEY: string }
interface Context { request: Request; env: Env }

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.SANDEEP_AUTH_BASE_URL || !env.SANDEEP_AUTH_KEY) {
    return Response.json({ error: 'Sandeep Auth is not configured on this Worker.' }, { status: 503 });
  }
  let base: URL;
  try { base = new URL(env.SANDEEP_AUTH_BASE_URL); } catch {
    return Response.json({ error: 'Invalid Sandeep Auth base URL.' }, { status: 500 });
  }
  if (base.protocol !== 'https:' || base.pathname.replace(/\/$/, '') !== '/v1') {
    return Response.json({ error: 'SANDEEP_AUTH_BASE_URL must be https://auth.s-d.us.ci/v1.' }, { status: 503 });
  }
  let body: { token?: unknown };
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
  if (typeof body.token !== 'string' || !body.token.trim()) {
    return Response.json({ error: 'Email verification token is required.' }, { status: 400 });
  }
  try {
    const upstream = await fetch(new URL(`${base.href.replace(/\/$/, '')}/auth/verify-email`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Sandeep-Key': env.SANDEEP_AUTH_KEY },
      body: JSON.stringify({ token: body.token.trim() }),
    });
    return new Response(await upstream.text(), { status: upstream.status, headers: {
      'Content-Type': upstream.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store',
    } });
  } catch {
    return Response.json({ error: 'Could not reach the Sandeep Auth service.' }, { status: 502 });
  }
}
