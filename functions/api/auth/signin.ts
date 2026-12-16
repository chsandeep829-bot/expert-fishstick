interface Env {
  SANDEEP_AUTH_BASE_URL: string;
  SANDEEP_AUTH_API_KEY: string;
  SANDEEP_AUTH_API_SECRET: string;
}

interface PagesContext {
  request: Request;
  env: Env;
}

export async function onRequestPost({ request, env }: PagesContext): Promise<Response> {
  if (!env.SANDEEP_AUTH_BASE_URL || !env.SANDEEP_AUTH_API_KEY || !env.SANDEEP_AUTH_API_SECRET) {
    return Response.json({ error: 'Authentication service is not configured on the server.' }, { status: 503 });
  }

  let baseUrl: URL;
  try {
    baseUrl = new URL(env.SANDEEP_AUTH_BASE_URL);
  } catch {
    return Response.json({ error: 'Invalid Sandeep Auth base URL configuration.' }, { status: 500 });
  }

  // Do not send live API credentials over an unencrypted connection.
  if (baseUrl.protocol !== 'https:') {
    return Response.json({ error: 'Sandeep Auth must be configured with an HTTPS base URL before sign-in can be enabled.' }, { status: 503 });
  }

  let credentials: unknown;
  try {
    credentials = await request.json();
  } catch {
    return Response.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  if (!credentials || typeof credentials !== 'object') {
    return Response.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  const { email, password } = credentials as { email?: unknown; password?: unknown };
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    return Response.json({ error: 'Email and password are required.' }, { status: 400 });
  }

  try {
    const upstream = await fetch(new URL('/api/v1/auth/signin', baseUrl), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-Key': env.SANDEEP_AUTH_API_KEY,
        'X-API-Secret': env.SANDEEP_AUTH_API_SECRET,
      },
      body: JSON.stringify({ email: email.trim(), password }),
    });

    const body = await upstream.text();
    return new Response(body, {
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
