# AI Council

A separate, mobile-friendly AI collaboration workspace.

## Website features

- Prepare one consistent prompt for independent AI answers.
- Open official ChatGPT, Gemini, and Claude chat websites.
- Paste responses and create a neutral comparison prompt.
- Start a camera preview only after granting browser permission.
- Start screen sharing only after choosing what to share in the browser picker.
- Install the website as an Android-friendly PWA where the browser supports installation.
- Cache the app shell for faster repeat loading and basic offline access.

Camera and screen previews currently stay local in the browser. They are not uploaded or sent to an AI model.

## AI provider status

The website currently uses the providers' official chat websites manually. It does not automatically call provider APIs or make the assistants communicate. Provider API access is separate from consumer chat access and may incur charges; free API access is not guaranteed. The app does not collect API keys or create subscriptions.

## Cloudflare Worker

A secure Worker foundation is in `worker/`. It validates requests and currently returns `providers_not_configured`; it does not yet call AI providers.

A manual GitHub Actions deployment workflow is available under **Actions → Deploy AI Council Worker**. The repository owner must first add `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as repository Actions secrets. Never commit or share these secrets.

## Local development

Open `index.html` in a modern browser for the basic workflow. Camera and screen capture require a secure HTTPS origin and browser support.

Run backend tests:

```sh
npm run test:worker
```

GitHub Pages publishes the website through the workflow in `.github/workflows/pages.yml`.
