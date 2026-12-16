# Expert Fishstick

React + Vite sign-in frontend deployed as a Cloudflare Worker with static assets and server-side Sandeep Auth API routes.

## Features

- Email/password sign-in via `POST /api/v1/auth/signin`.
- Forgot password via `POST /api/v1/auth/password-reset`.
- Google sign-in using Firebase's browser popup, followed by Sandeep Auth's `POST /api/v1/auth/oauth` token exchange.
- A success / thank-you screen after a successful sign-in.

## Cloudflare Worker runtime secrets

In **Workers & Pages → expert-fishstick → Settings → Variables and secrets → Production**, add these as encrypted runtime secrets/variables:

- `SANDEEP_AUTH_BASE_URL` — use the HTTPS origin, `https://authentication.cloud.run`.
- `SANDEEP_AUTH_API_KEY` — your Sandeep Auth API key.
- `SANDEEP_AUTH_API_SECRET` — your Sandeep Auth API secret.

Never put the API secret in React/Vite variables, source files, commits, or client-side `VITE_*` variables. The API key and secret are added only by Pages Functions. The public Firebase configuration is fetched from Sandeep Auth's `GET /api/v1/auth/config` endpoint using the API key.

The Worker API handlers reject non-HTTPS upstream URLs to protect credentials in transit. The documentation lists HTTP as the canonical base URL but also lists HTTPS as an allowed API origin; this project uses HTTPS for server-to-server calls.

## Required Sandeep Auth project settings

In your Sandeep Auth project settings:

1. Enable **Gmail / Email & Password**.
2. Enable **Password Recovery**.
3. Enable **Google OAuth**.
4. Add your deployed Expert Fishstick website origin under **Authorized Domains**.

For Google OAuth, configure the Google OAuth client/Firebase project as described in Sandeep Auth's developer documentation. The Firebase IdP handler redirect URI is:

```text
https://totemic-ability-lgmzr.firebaseapp.com/__/auth/handler
```

Add your deployed app origin to the authorized JavaScript origins. If you use the custom OAuth callback flow instead, Sandeep Auth documents `https://auth.s-d.us.ci/callback` as an app callback example; this implementation uses the Firebase popup + ID-token exchange flow and does not use that callback route.

## API routes in this repository

- `POST /api/auth/signin` — email/password sign-in proxy.
- `POST /api/auth/password-reset` — password reset email proxy.
- `GET /api/auth/config` — fetches public Firebase config and enabled provider flags.
- `POST /api/auth/oauth` — exchanges the Firebase Google ID token for a Sandeep Auth session.

## Local development

Run `npm run build` then `npx wrangler dev` for local development, with the server-side variables configured locally. Deploy with `npm run build` and `npx wrangler deploy`. The `wrangler.toml` file connects `dist` as the `ASSETS` binding and sends `/api/*` requests through the Worker first. Never commit real credentials.

## Notes

The UI displays a thank-you screen after the API confirms successful sign-in. Persistent browser session storage, refresh-token rotation, protected routes, and sign-out are not implemented yet.
