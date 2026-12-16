interface Env { SANDEEP_AUTH_BASE_URL: string; SANDEEP_AUTH_API_KEY: string }
interface Context { env: Env }
export async function onRequestGet({ env }: Context): Promise<Response> {
  if (!env.SANDEEP_AUTH_BASE_URL || !env.SANDEEP_AUTH_API_KEY) return Response.json({ error: 'Auth public configuration is not set.' }, { status: 503 });
  let base: URL; try { base = new URL(env.SANDEEP_AUTH_BASE_URL); } catch { return Response.json({ error: 'Invalid auth base URL.' }, { status: 500 }); }
  if (base.protocol !== 'https:') return Response.json({ error: 'Configure Sandeep Auth with HTTPS.' }, { status: 503 });
  try {
    const upstream = await fetch(new URL('/api/v1/auth/config', base), { headers: { 'X-API-Key': env.SANDEEP_AUTH_API_KEY }, cache: 'no-store' });
    return new Response(await upstream.text(), { status: upstream.status, headers: { 'Content-Type': upstream.headers.get('Content-Type') || 'application/json', 'Cache-Control': 'no-store' } });
  } catch { return Response.json({ error: 'Could not load Sandeep Auth configuration.' }, { status: 502 }); }
}
