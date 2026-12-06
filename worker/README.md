# AI Council secure backend

This is a separate Cloudflare Worker backend. It is independent from the GitHub Pages website.

## Current backend capabilities

- `GET /health` confirms the Worker is running.
- `POST /api/council` validates the browser origin, JSON content type, request size, and question.
- Provider calls are intentionally disabled and return `503 providers_not_configured`.
- No API key is accepted from the browser.
- CORS allows only `https://haydartatar2011-dev.github.io`.

## Deploy from GitHub Actions

A manual workflow is available at **Actions → Deploy AI Council Worker → Run workflow**.

Before it can deploy, the repository needs two GitHub Actions secrets, added by the repository owner under **Settings → Secrets and variables → Actions**:

- `CLOUDFLARE_API_TOKEN`: a Cloudflare API token with permission to deploy Workers for this account.
- `CLOUDFLARE_ACCOUNT_ID`: the Cloudflare account ID.

The workflow uses the Cloudflare Wrangler action and the checked-in `worker/wrangler.toml`. It does not expose secrets in the website or commit them to Git. Do not send secrets in chat.

After a successful deployment, the Worker URL will be shown in the Actions log. Check `https://<worker-host>/health`; it should return JSON with `ok: true`. The current health response will still say providers are not configured.

## Local deployment alternative

From this directory, authenticate to Cloudflare and run:

```sh
npx wrangler deploy
```

## Provider connections

The backend currently does not call OpenAI, Google, or Anthropic. Their API access is separate from their consumer chat websites, may require account credentials, and is not guaranteed to be free. Do not put provider keys in `index.html`, Git commits, or browser storage. Any future provider credentials must be stored as Cloudflare Worker secrets and used only on the server.

## Local tests

From the repository root:

```sh
npm run test:worker
```
