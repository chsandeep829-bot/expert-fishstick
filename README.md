# Expert Fishstick

React + Vite sign-in frontend connected to Sandeep Auth through a Cloudflare Pages Function.

## Sandeep Auth configuration

Set these as **server-side Cloudflare Pages environment variables** (Production and Preview as needed):

- `SANDEEP_AUTH_BASE_URL` — HTTPS base URL for your Sandeep Auth service, e.g. `https://authentication.cloud.run`
- `SANDEEP_AUTH_API_KEY` — newly rotated Sandeep Auth API key
- `SANDEEP_AUTH_API_SECRET` — newly rotated Sandeep Auth API secret

Do not put the API key or secret in React/Vite variables, source files, commits, or client-side `VITE_*` variables. The browser calls `/api/auth/signin`; the Pages Function adds the credentials and forwards the request to `/api/v1/auth/signin`.

The function deliberately rejects non-HTTPS base URLs so live credentials are not transmitted over plain HTTP.

## Local development

Vite alone does not execute Cloudflare Pages Functions. Use the Cloudflare Pages local development workflow (Wrangler) with the server-side variables configured in a local, untracked environment file. Never commit real credentials.

## Current API scope

This repository currently wires the email/password sign-in endpoint only. Signup, Google/GitHub OAuth, password reset, token/session persistence, and sign-out need the corresponding Sandeep Auth API endpoint specifications before they can be implemented safely.
