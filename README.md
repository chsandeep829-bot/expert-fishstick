# Expert Fishstick

React + Vite authentication frontend deployed as a Cloudflare Worker with static assets and server-side Sandeep Auth API routes.

## Features

- Email/password account creation via `POST /api/v1/auth/signup`.
- Email/password sign-in via `POST /api/v1/auth/signin`.
- Forgot password via `POST /api/v1/auth/password-reset`.
- Google sign-in using Firebase's browser popup, followed by Sandeep Auth's `POST /api/v1/auth/oauth` token exchange.
- A success / thank-you screen after account creation or sign-in.

## Cloudflare Worker runtime secrets

In **Workers & Pages → expert-fishstick → Settings → Variables and secrets → Production**, add these as encrypted runtime secrets/variables:

- `SANDEEP_AUTH_BASE_URL` — HTTPS origin for your Sandeep Auth API, for example `https://auth.s-d.us.ci`.
- `SANDEEP_AUTH_API_KEY` — your Sandeep Auth project API key.
- `SANDEEP_AUTH_API_SECRET` — your Sandeep Auth project API secret.

Never put the API secret in React/Vite variables, source files, commits, or client-side `VITE_*` variables. The API key and secret are added only by Worker server-side handlers. The public Firebase configuration is fetched from Sandeep Auth's `GET /api/v1/auth/config` endpoint using the API key.

Set `SANDEEP_AUTH_BASE_URL` to exactly `https://auth.s-d.us.ci` (no old `authentication.cloud.run` address and no `http://`). The Worker rejects non-HTTPS upstream URLs so credentials are never sent over an unencrypted connection.

## Required Sandeep Auth project settings

In your Sandeep Auth project settings:

1. Enable **Gmail / Email & Password**.
2. Enable **Password Recovery**.
3. Enable **Google OAuth**.
4. Add your deployed Expert Fishstick website origin under **Authorized Domains**.\n5. Open the Sandeep Auth dashboard while signed in with the verified project-owner account and let it sync the project and active API key to the gateway KV registry. The gateway starts with an empty registry; auth calls will fail until this sync succeeds.

For Google OAuth, configure the Google OAuth client/Firebase project as described in Sandeep Auth's developer documentation. The Firebase IdP handler redirect URI is:

```text
https://totemic-ability-lgmzr.firebaseapp.com/__/auth/handler
```

Add your deployed app origin to the authorized JavaScript origins. This implementation uses the Firebase popup + ID-token exchange flow and does not use a custom callback route.

## API routes in this repository

- `GET /api/auth/config` — fetches public Firebase config and enabled provider flags.
- `POST /api/auth/signup` — server-side email/password account creation proxy.
- `POST /api/auth/signin` — email/password sign-in proxy.
- `POST /api/auth/password-reset` — password reset email proxy.
- `POST /api/auth/oauth` — exchanges the Firebase Google ID token for a Sandeep Auth session.

## Deployment

The Worker serves the built `dist` assets and routes `/api/*` through the Worker first. Build with `npm run build` and deploy with `npx wrangler deploy`. Configure the three runtime secrets before testing authentication. Never commit real credentials.

## Current limitations

The app shows a thank-you screen after the API confirms account creation or sign-in. Persistent browser session restoration, refresh-token rotation, protected routes, sign-out, GitHub OAuth UI, and session revocation are not implemented yet.
