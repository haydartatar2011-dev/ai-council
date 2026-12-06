# AI Council

A zero-cost manual AI collaboration workspace.

## What works now

- Enter one question and generate a consistent prompt.
- Open the official ChatGPT, Gemini, and Claude websites.
- Paste each assistant's response into its own field.
- Generate a neutral comparison prompt containing the responses.
- Copy prompts and answers to move between the browser tabs.

## Important: honest connection status

This first version does **not** call the providers' APIs and does **not** make the assistants communicate automatically. It uses their official chat websites manually. The app does not collect API keys, create subscriptions, or make paid requests.

Free-plan availability and usage limits are controlled by each provider and can change. Official API access is not guaranteed to be free.

## Run locally

Open `index.html` in a modern browser. No build step or package installation is required.

## Publish with GitHub Pages

1. In this repository, open **Settings → Pages**.
2. Under **Build and deployment**, choose **GitHub Actions** as the source.
3. The included workflow publishes the static site from the repository root.
4. When the workflow finishes, GitHub shows the public Pages URL in **Settings → Pages**.

No API keys or secrets are required for this manual version.
