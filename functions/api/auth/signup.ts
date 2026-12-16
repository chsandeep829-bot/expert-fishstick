interface Env {
  SANDEEP_AUTH_BASE_URL: string;
  SANDEEP_AUTH_API_KEY: string;
  SANDEEP_AUTH_API_SECRET: string;
}

interface Context {
  request: Request;
  env: Env;
}

export async function onRequestPost({ request, env }: Context): Promise<Response> {
  if (!env.SANDEEP_AUTH_BASE_URL || !env.SANDEEP_AUTH_API_KEY || !env.SANDEEP_AUTH_API_SECRET) {
    return Response.json({ error: 'Authentication service is not configured.' }, { status: 503 });
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(env.SANDEEP_AUTH_BASE_URL);
  } catch {
    return Response.json({ error: 'Invalid Sandeep Auth base URL configuration.' }, { status: 500 });
  }
  if (baseUrl.protocol !== 'https:') {
    return Response.json({ error: 'Sandeep Auth must be configured with an HTTPS base URL before account creation can be enabled.' }, { status: 503 });
  }

  let body: { email?: unknown; password?: unknown; displayName?: unknown };
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (typeof body.email !== 'string' || !body.email.trim() ||
      typeof body.password !== 'string' || body.password.length < 6 ||
      (body.displayName !== undefined && typeof body.displayName !== 'string')) {
    return Response.json({ error: 'A valid email and a password of at least 6 characters are required.' }, { status: 400 });
  }

  try {
    const upstream = await fetch(new URL('/api/v1/auth/signup', baseUrl), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': env.SANDEEP_AUTH_API_KEY,
        'X-API-Secret': env.SANDEEP_AUTH_API_SECRET,
      },
      body: JSON.stringify({
        email: body.email.trim(),
        password: body.password,
        ...(typeof body.displayName === 'string' && body.displayName.trim()
          ? { displayName: body.displayName.trim() }
          : {}),
      }),
    });
    return new Response(await upstream.text(), {
      status: upstream.status,
      headers: {
        'Content-Type': upstream.headers.get('Content-Type') || 'application/json',
        'Cache-Control': 'no-store',
      },
    });
  } catch {
    return Response.json({ error: 'Could not reach the Sandeep Auth service.' }, { status: 502 });
  }
}
