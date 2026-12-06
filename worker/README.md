# AI Council secure backend

This Worker is a guarded placeholder for the separate GitHub Pages website.

## Current behaviour

- GET /health confirms the Worker is running and reports mode: manual_no_api.
- POST /api/council validates the origin, JSON content type, request size, and question.
- Valid API requests deliberately return 503 api_calls_disabled.
- The Worker makes no requests to OpenAI, Google, or Anthropic.
- Provider credentials are never read or used, even if secrets exist in the Worker environment.
- CORS allows only https://haydartatar2011-dev.github.io.

This is intentional: the Council is being kept in a no-cost manual mode. A provider API key does not mean API usage is free, and this project must not trigger charges unexpectedly.

## Deploy from GitHub Actions

The manual Actions → Deploy AI Council Worker workflow requires Cloudflare deployment credentials if the repository owner chooses to deploy the Worker. Those credentials are unrelated to provider API keys. Never place secrets in website files, Git commits, or chat messages.

## Local tests

From the repository root:

    npm run test:worker
