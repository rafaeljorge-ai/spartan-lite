# Spartan

Spartan Lite is the free, manual edition for individual accounts. The production target is [Spartan](https://spartan.mavik-ai-solutions.workers.dev). See [STATUS](STATUS.md) for verified availability. A passkey and a one-time recovery code protect each account. No subscription, billing or AI is enabled. The pilot supports 100 accounts, three exercises with three sets, 120 daily changes per account (UTC), and 250 saved plan versions. The first routine is illustrative. Use the plan editor to adapt names, instructions and water goal. A network connection is required.

The hosted bundle uses worker/hosted.ts and the approved origin. The root on local development servers is a demonstration. Never publish the default development config. See [architecture](docs/ARCHITECTURE.md) for the first release procedure.

## Free Lite rehearsal

For developers, run `npm ci`, `npm run build` and `bash scripts/lite.sh --serve`. Open `http://localhost:8789/lite` on this Mac. Only use fictitious entries and a test passkey. This separate loopback Worker uses temporary D1 and deletes its local database when stopped. Remove the test passkey from the device afterwards. The regular development server only serves the demonstration below. No public signups or external integrations are enabled.

The automated journey `bash scripts/lite.sh` uses virtual authenticators, checks reload and sign-in, recovers the account with a new key, rejects the old session, code and key, then confirms deletion of routine records. It does not test physical devices.

## Local prototype

Developers need Node 22.22 or compatible, npm and Gitleaks. Run `npm ci`, then `npm run dev` and open the local URL. Tap the prefilled sets, meals, water and sleep controls. The simulated coach reacts locally. The setup walkthrough is under Configurações. Reload clears the browser-only example. Only the health endpoint is live. Owner authentication, installation and provider calls remain pending.

For local verification install the test browser with `npx playwright install chromium --only-shell` and run `bash scripts/gate.sh`. This builds the prototype, checks the API and exercises the browser flow. A separate local-only Worker writes a fixed synthetic exercise twice to temporary D1, restarts and checks the row count and Agents SDK checkpoint. Its Wrangler configuration is for tests only. The Cloudflare Free installation still needs live validation.

Lite launches first, free of charge and without AI or payment setup. Pro follows later through Stripe for R$ 9,90 in month one, then R$ 19,90 each month. No free trial.

## Hosted experience

Register once and track workouts, meals and water for free. Pro adds a consent-based coach with metered OpenRouter usage. Only Stripe handles subscriptions via card or Pix Automático where enabled. The optional self-hosted Lite path is separate from hosted signup.

## Documentation
- [Visual identity and PWA assets](docs/identidade/README.md)
- [Changelog](CHANGELOG.md)
- [Product requirements](docs/PRD.md)
- [Architecture and data](docs/ARCHITECTURE.md)
- [Installation and setup](docs/SETUP_WIZARD.md)
- [Delivery plan and increment specs](docs/IMPLEMENTATION_PLAN.md)
- [Spartan Lite and Pro approved plan](docs/superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md)
- [Free-tier and risk register](docs/FREE_TIER.md)
- [Acceptance and security gates](docs/ACCEPTANCE_TESTS.md)
- [Codex execution instructions](AGENTS.md)
- [Security policy (draft)](SECURITY.md)

## Deployment
**Do not add a 'Deploy to Cloudflare' badge until it works end-to-end on a fresh Cloudflare Free account.** Cloudflare supports deploy buttons and provisioning, but this specific project has not been implemented/tested.

Official references:
- https://developers.cloudflare.com/workers/platform/deploy-buttons/
- https://developers.cloudflare.com/workers/framework-guides/web-apps/react/
- https://developers.cloudflare.com/agents/platform/limits/
- https://developers.cloudflare.com/workers/platform/limits/
- https://openrouter.ai/docs/
- https://core.telegram.org/bots/api

## Licensing
Licensed under [Apache License 2.0](LICENSE). Verify third-party dependencies/assets before release.

## Privacy
Public repository must contain **zero** private API keys, Telegram bot tokens, personal health histories, progress photos, exam results, or production dumps. Use synthetic fixture data only.

## First hosted milestone

Two authenticated users can resume isolated workouts after restart. Verify migrations, recovery and quotas before collecting data.

## Continue development
Open this repository in Codex and say `Continue`. Follow [AGENTS.md](AGENTS.md) and [STATUS.md](STATUS.md).
