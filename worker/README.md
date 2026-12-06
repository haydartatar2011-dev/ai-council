# AI Council secure backend

This is a separate Cloudflare Worker backend. It does not change or deploy the GitHub Pages website.

## Current status

- `GET /health`: confirms the Worker is running.
- `POST /api/council`: validates the browser origin, JSON content type, request size, and question.
- Provider calls are deliberately disabled and return `503 providers_not_configured`.
- No API key is required or accepted from the browser.
- CORS allows only the exact origin configured in `ALLOWED_ORIGIN`.

## Before deployment

1. Confirm the GitHub Pages URL in the repository's **Settings → Pages**.
2. In `wrangler.toml`, set `ALLOWED_ORIGIN` to that exact origin (scheme + hostname only; no path).
3. Install Wrangler in a trusted local development environment and authenticate to Cloudflare.
4. From this directory, run `npx wrangler deploy`.

Do not put provider keys in `index.html`, GitHub commits, or browser storage. If a provider is ever approved and configured, store its key as a Cloudflare Worker secret, not a plain-text variable.

## Local checks

From the repository root:

```sh
node --test tests/worker.test.mjs
```

This backend scaffold does not make paid requests and does not connect any AI provider yet.
