# Instructions for coding agents — Spartan Lite

## Mission and constraints
Read README.md and docs/ before implementation. Build a **beginner-installable**, individual, open-source agentic health/fitness tracker. Strict MVP constraint: no mandatory paid hosting or VPS; only intended spend is OpenRouter LLM usage. Do not claim infinite free usage. Do not introduce a second model provider, manual model selector, mandatory Telegram, email, Resend, Supabase, Python backend or custom domain without proposing the tradeoff.

## Engineering rules
- TypeScript strict, React/Vite, Hono, Cloudflare Workers, Cloudflare Agents SDK; modular monolith; D1/Drizzle for domain truth; Durable Objects for agent state; R2 optional.
- Favour **one deploy** and few integrations, zero terminal for the person installing; developer tooling may use CLI.
- Never commit keys/tokens, real health data or account IDs. Provide `.env.example` only with placeholders, `.dev.vars` ignored, GitHub Actions secrets securely.
- First-run claim must be protected by a per-instance unpredictable bootstrap credential, not a publicly accessible `/setup` first-come-first-served page. Close claim after use; recovery needs robust owner proof.
- Web and Telegram identity linking: server-side validated webhook secret, owner allowlist, expiring one-use code, replay defence; no group access to health data.
- Sensitive photos/labs require explicit consent, private storage, signed URLs, retention policy, deletion and no provider use for model training without authorization.
- Version training plans; log actions with source/confidence; do not auto-change high-impact training or nutrition plans without review.
- Keep deterministic rules and structured data outside LLM memory; LLM uses strictly validated tools. All records must be exportable and usable when OpenRouter unavailable.
- Health features provide education and triage, not diagnosis or prescription. Stop unsafe recommendations, especially with chest symptoms.
- Use conventional commits `type(scope): imperative subject` in English, <= 50 chars.

## Work sequence
1. Prove **Workers Free compatibility** of build, agent runtime, and state; record exact deployment conditions and any payment/card restrictions.
2. One-click provisioning and protected bootstrap; lock down owner login and emergency recovery.
3. OpenRouter key entry, model selection internal by capability/cost, minimal chat + real tool call + durable persistence.
4. Optional Telegram getMe, webhook secret, linking, responses and retries.
5. Only then add workouts, diet, running, photos and assessments.
6. Test `workers.dev` PWA, alarm when app closed, migration/upgrade without data loss, export/delete.
7. Conduct nontechnical-user install test. No fake 'ready' state or untested claims.

## Definition of done
At each milestone: types, tests, security checks, cost/quota measurement, documentation updates, explicit known limitations. If Free tier or one-click claim cannot be validated, stop and report alternatives with evidence. Never silently upgrade Cloudflare to Paid.

## Official references
https://developers.cloudflare.com/workers/platform/deploy-buttons/
https://developers.cloudflare.com/workers/framework-guides/web-apps/react/
https://developers.cloudflare.com/agents/
https://core.telegram.org/bots/api
https://openrouter.ai/docs/

## Resume protocol (including "Continue" / "Continue o projeto")
When asked to continue, inspect git status, current branch and recent commits, then read README.md, docs/ and STATUS.md. Select the first incomplete P0 task, implement it, run relevant tests, and update STATUS.md with evidence, blockers and next action. Do not merely restate the plan. Preserve existing work. Do not claim a deploy or test passed without execution evidence. Ask only for unavoidable external authorization, credentials or material architectural decisions. Never request secrets in chat or commit them. Do not deploy paid resources or switch plans without explicit approval.

## Zero-manual-infrastructure acceptance
The release installer must provision D1 and Durable Objects bindings, apply versioned idempotent migrations automatically before readiness, and create per-instance secrets securely. Test fresh installation and upgrades with existing data. The user must never run SQL, Wrangler, npm or a terminal. If the platform cannot automate any required step, document the blocker and test a safe alternative; do not claim one-click installation. R2 remains optional until free activation is verified. The setup UI must report actual readiness, then ask only for owner authentication/recovery, OpenRouter key and optional Telegram token/link. Model selection is automatic. No mandatory email.
