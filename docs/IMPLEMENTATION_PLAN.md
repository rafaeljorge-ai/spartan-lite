# Implementation Plan — incremental and test-driven

## P0 — prove feasibility before product modules
1. Scaffold TypeScript React/Vite + Cloudflare Vite plugin + Hono; Workers static assets + API, one deployed Worker; smoke test.
2. Add version-pinned Agents SDK, Durable Objects SQLite and D1/Drizzle; small proof that exercises persist across requests and deploys.
3. Verify real Workers Free plan on a newly registered Cloudflare account; report card requirement, free quotas and DO/Agents runtime CPU/memory impact. Record evidence, do not silently upgrade.
4. Prototype Cloudflare Deploy button with provisioning, migrations and setup secrets. In particular demonstrate secure per-install bootstrap credentials and data isolation.
5. Implement tested one-owner authentication and recovery (passkey feasibility, alternative password + codes). Threat-model claim takeover.
6. Add OpenRouter BYOK encrypted storage, verified tool-capable model, actual tool invocation writing D1, recall in a fresh session, error states and spending cap.
7. Add optional Telegram token validation/getMe, setWebhook with secret_token, pairing and idempotent callback. Rich UI optional.
8. Validate DO alarm or Cron job while no browser open. Exact storage, schedule and free-tier cost behaviour.
9. E2E tests and novice installation; document failures. **Only then add Deploy button to README.**

## P1 — everyday use
- Personal onboarding and consent.
- Workouts, exercise catalog, sessions, sets, load/reps/RIR, attendance, pain flags, plan versions.
- Meals by text; manual edits, macro estimation and transparent confidence.
- Weight, goals, charts, mobile PWA and basic export.

## P2 — multimodal health tracking
- Image meal logging with confirmation and costs.
- Running workouts and progress; conservative intensity.
- Photos and documents only with private attachment storage, consent and deletion.
- Evidence library with public/allowed licensed references, citations and versioning.
- Interpreting labs educationally, no diagnostics, hormone treatment or supplement prescribing.

## P3 — proactive coaching
- Opt-in daily/weekly reminders, timezone, quiet hours and notifications.
- Weekly report: training attendance, pace, weights, food adherence, sleep, behavior; call out missing data honestly.
- Plan revision proposals with explicit approval, recovery checks and no automatic unsafe progression.
- Telegram Rich Messages/widgets (based on mavikai-brain study) with plain text fallback; Mini App reuse PWA only if valuable.

## P4 — public OSS
- Nontechnical installation study; remove unnecessary external accounts.
- Validate no leaked keys, export/delete, privacy policy and no maintainer telemetry.
- Add exact Apache-2.0 LICENSE text, dependency/license audit, changelog and docs.
- Performance, costs, quota exhaustion and cold start resilience.
- First public release only if every P0 acceptance check passes.

## Implementation notes
Codex should implement and run tests, not infer that documentation means code exists. Keep `main` usable, work in reviewed feature branches where possible. Use concise conventional commits. If free-tier compatibility is blocked, report a comparison before swapping providers or architecture.
