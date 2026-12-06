# AI Council

A separate, mobile-friendly AI collaboration workspace.

## Current working scope

- Prepare separate prompts for ChatGPT and Gemini.
- Open their chat sites manually and paste answers back into the Council.
- Prepare an additional critic prompt that reviews both answers; this is a second pass using ChatGPT or Gemini, not a third provider.
- Create a neutral comparison prompt and store the final answer in the session.
- Camera and screen previews require permission and stay local in the browser.

## Provider connection limits

This repository does not make provider API calls. It does not collect API keys or trigger usage charges.

A real three-provider API integration is not available in the current no-cost setup:
- OpenAI's current API-credit benefit is limited to eligible paid Pro and Business subscriptions; a Free ChatGPT account is not eligible.
- Anthropic's self-serve API has no free tier, and Claude's consumer service is 18+.
- Google's Gemini API requires developers to be 18+, restricts API clients likely to be accessed by under-18s, and requires Paid Services for EEA users.

Do not bypass provider age, account, regional, or billing rules. No provider credentials are stored in this repository.

## Local development

Open index.html in a modern browser for the manual workflow. Camera and screen capture require a secure HTTPS origin and browser support.

Run backend tests:

    npm run test:worker
