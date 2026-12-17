# Expert Fishstick

React + Vite authentication frontend deployed as a Cloudflare Worker. Email/password registration and login are proxied server-side to **Sandeep Auth v1**.

## Sandeep Auth v1 integration

The core email/password routes use the documented API contract:

- `POST /v1/auth/register` — account registration (the app proxy is `POST /api/auth/signup`).
- `POST /v1/auth/login` — account login (the app proxy is `POST /api/auth/signin`).
- `POST /v1/auth/verify-email` — email verification (the app proxy is `POST /api/auth/verify-email`).

The Worker sends the project key in `X-Sandeep-Key`. It does not send the project key to browser code.

## Cloudflare Worker secrets

In **Workers & Pages → expert-fishstick → Settings → Variables and secrets → Production**, configure:

- `SANDEEP_AUTH_BASE_URL` = `https://auth.s-d.us.ci/v1`
- `SANDEEP_AUTH_KEY` = your project's `sa_live_*` key, stored as an encrypted secret.

Do not use a `VITE_*` variable for the key. Do not commit real keys to GitHub.

The repository still contains the previous Firebase Google OAuth and password-reset handlers. Their API contracts were not included in the supplied Sandeep Auth v1 documentation, so they have not been silently rewritten to guessed endpoints. The existing UI's Google and forgot-password options therefore remain on the legacy handler contract until Sandeep Auth publishes those endpoint specifications.

## Sandeep Auth project setup

1. Create a project in [Sandeep Auth](https://auth.s-d.us.ci).
2. Add the deployed Expert Fishstick origin to the project's allowed domains and redirect URLs.
3. Generate a least-privilege project key with the scopes required by the enabled endpoints.
4. Add the key as the encrypted `SANDEEP_AUTH_KEY` Worker secret.
5. Enable email/password registration and email verification in the Sandeep Auth project.

## Deployment

Build with `npm run build` and deploy with `npx wrangler deploy`. Configure Worker secrets before testing. Never place live credentials in source code or browser bundles.
