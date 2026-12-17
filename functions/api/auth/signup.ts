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
  let body: { email?: unknown; password?: unknown; name?: unknown; displayName?: unknown };
  try { body = await request.json(); } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }
  const name = typeof body.name === 'string' ? body.name : body.displayName;
  if (typeof body.email !== 'string' || !body.email.trim() ||
      typeof body.password !== 'string' || body.password.length < 6 ||
      (name !== undefined && typeof name !== 'string')) {
    return Response.json({ error: 'A valid email and a password of at least 6 characters are required.' }, { status: 400 });
  }
  try {
    const upstream = await fetch(new URL(`${base.href.replace(/\/$/, '')}/auth/register`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Sandeep-Key': env.SANDEEP_AUTH_KEY },
      body: JSON.stringify({ email: body.email.trim(), password: body.password, ...(typeof name === 'string' && name.trim() ? { name: name.trim() } : {}) }),
    });
    return new Response(await upstream.text(), { status: upstream.status, headers: {
      'Content-Type': upstream.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store',
    } });
  } catch {
    return Response.json({ error: 'Could not reach the Sandeep Auth service.' }, { status: 502 });
  }
}
