# AI Council

A separate, mobile-friendly AI collaboration workspace.

## Working no-cost workflow

1. Enter a question and prepare three independent prompts.
2. Copy each prompt into the matching official ChatGPT, Gemini, or Claude chat website.
3. Paste each answer into its matching box in the Council.
4. Create a neutral review prompt and paste it into one assistant for a final comparison.

The website does not make provider API calls in this mode. It does not collect API keys, use API credits, or claim that the assistants have communicated automatically. Consumer website access and free-plan availability are controlled by each provider.

## Camera and screen

Camera and screen previews require browser permission and stay local in the browser. They are not uploaded or sent to an AI.

## Cloudflare Worker

A secure Worker foundation is in the worker directory. It validates requests and explicitly keeps automated provider API calls disabled. It does not make external AI requests and does not use provider secrets. The API endpoint returns 503 api_calls_disabled so the site cannot accidentally trigger paid API usage.

A manual GitHub Actions deployment workflow is available under Actions → Deploy AI Council Worker. The repository owner must add Cloudflare deployment secrets only if they choose to deploy the Worker. Never commit or share deployment secrets.

## Local development

Open index.html in a modern browser for the manual workflow. Camera and screen capture require a secure HTTPS origin and browser support.

Run backend tests:

    npm run test:worker
