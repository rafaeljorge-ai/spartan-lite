# Spartan Lite

> Open-source, single-user, BYOK personal performance agent. **Planning / proof-of-concept stage. Not deployed or clinically validated.**

## Mission
A complete beginner should be able to deploy their own personal training, running and nutrition assistant without a VPS, custom domain, terminal, paid infrastructure plan, or knowledge of LLM models. The only intended variable expense is the user's **OpenRouter** usage, subject to free-tier availability and technical validation.

## Local prototype

Developers need Node 22.22 or compatible, npm and Gitleaks. Run `npm ci`, then `npm run dev` and open the local URL. Tap the prefilled sets, meals, water and sleep controls. The simulated coach reacts locally. The setup walkthrough is under Configurações. Reload clears the browser-only example. Only the health endpoint is live. Owner authentication, installation and provider calls remain pending.

For local verification install the test browser with `npx playwright install chromium --only-shell` and run `bash scripts/gate.sh`. This builds the prototype, checks the API and exercises the browser flow. A separate local-only Worker writes a fixed synthetic exercise twice to temporary D1, restarts and checks the row count and Agents SDK checkpoint. Its Wrangler configuration is for tests only. The Cloudflare Free installation still needs live validation.

## Locked product decisions
- Repository: `rafaeljorge-ai/spartan-lite`. Architecture: **TypeScript modular monolith**.
- Host: **Cloudflare Workers Free**, with **React/Vite PWA and API in one deployment**.
- Proposed stack: Hono, Cloudflare Agents SDK, Durable Objects SQLite, D1/Drizzle, optional private R2 (subject to account and billing requirements).
- **OpenRouter only** initially. The person enters **one API key**. No model-selection UI: system-owned versioned routing by tool use, image support, availability, privacy and explicit spending cap.
- Telegram Bot optional. It must not block web onboarding or workouts.
- No mandatory email, Resend, Supabase, VPS, custom domain, Docker, Redis or background server.
- One instance per owner; not multitenant. Not a production medical device.

## User experience
1. Visit landing page and click **Install Spartan Lite**.
2. Sign in to/create Cloudflare account, authorize deployment and GitHub copy.
3. Visit dedicated `*.workers.dev` URL, claim ownership **securely** and set passkey or password plus emergency recovery code.
4. Paste an OpenRouter key (create at https://openrouter.ai/keys); validate once and display any cost before paid test calls.
5. Optionally create a Telegram bot at https://t.me/BotFather, paste token, validate, configure secure webhook and link owner with an expiring one-use code.
6. Begin personal onboarding in the PWA (or Telegram when linked). Install the PWA on smartphone.

No page asking whether the user wants an economical, balanced or advanced model.

## Planned capabilities
- Daily workout logging (exercises, sets, load, reps, RIR, pain, attendance), running (distance/pace/time/HR), nutrition (food via text/photo with editable estimates).
- Personal goals, weight, waist, measurements, optional standardized photos, optional lab documents and longitudinal charts.
- An evidence-grounded coach with durable structured history, versioned training plans, weekly reviews and opt-in reminders.
- No medical diagnosis, no hormone or supplement prescriptions, no exact body-fat measurement from a photo, and no unsafe exercise recommendations.

## Documentation
- [Visual identity and PWA assets](docs/identidade/README.md)
- [Changelog](CHANGELOG.md)
- [Product requirements](docs/PRD.md)
- [Architecture and data](docs/ARCHITECTURE.md)
- [Installation and setup](docs/SETUP_WIZARD.md)
- [Delivery plan and increment specs](docs/IMPLEMENTATION_PLAN.md)
- [Spartan Lite and Pro product proposal](docs/superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md)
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

## First deliverable
One fresh-account Cloudflare deployment which survives restart, supports protected owner login and recovery, calls OpenRouter, uses a real agent tool to save and retrieve data, and (optionally) sends/receives Telegram messages. Record exact costs, CPU usage, quota behavior, setup friction and failures. **No claim of success before tests.**

## Continue development
Open this repository in Codex and say `Continue`. Follow [AGENTS.md](AGENTS.md) and [STATUS.md](STATUS.md).
