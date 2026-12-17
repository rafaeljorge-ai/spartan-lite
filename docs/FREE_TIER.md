# Free-tier feasibility and open risks

## Serviço hospedado aprovado em 17/12/2026

[Plano aprovado](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md). Medir o consumo agregado no SaaS e por conta ativa. A hipótese gratuita abaixo cobre apenas a instância independente.

## Referência original para instalação independente

## Hard product constraint
No VPS, custom domain or paid infrastructure plan **required** for one user; they may pay for OpenRouter inference only. This is a **hypothesis to validate on an actual new Cloudflare Free account**, not a cost guarantee. Cloud providers can change quotas and terms.

## Current candidates
- Workers Free: code execution + one React/Vite frontend API deployment. Verify daily request, CPU and memory constraints.
- Agents SDK + SQLite Durable Objects: verify available Free features, included operations, execution/alarms, storage and concurrency in actual deployment.
- D1: verify Free reads/writes/storage for source-of-truth records and automatic provisioning/migrations.
- R2: optional. **Investigate whether the Free allowance requires a billing method to activate**; if it does, keep photos/exam upload out of the first zero-payment install or design another privacy-safe option.
- OpenRouter: only intentional LLM expense, user controls credits and budgets. A model may be unavailable or prices may change.
- Telegram Bot API: bot token creation needs BotFather, human user interaction, and linking. Bot optional.

## Hidden cost / friction register
1. Developer's public demo vs user's own self-hosted deployment are **different billing models**.
2. GitHub account and Cloudflare account add onboarding friction. Verify whether Cloudflare copy/deploy can eliminate GitHub registration for the novice.
3. Credit-card verification and R2 activation must be tested, not guessed.
4. Correct owner bootstrap requires a per-instance secret. Avoid public setup takeover and never bake shared secrets into the repository.
5. Outgoing mail is excluded. Passkey/recovery codes need proven account recovery and lost-device story.
6. LLM cost could be amplified by malicious/accidental loops. Put hard max tool calls, spend estimates, quotas, timeouts and circuit breakers.
7. User-managed bot token can leak; encrypt at rest and provide rotation.
8. Storage, exports, privacy and consent matter even at prototype stage when handling health data.
9. Open-source Apache-2.0 permits commercial forks; license does not grant brand name.

## Official links to recheck each release
- https://developers.cloudflare.com/workers/platform/deploy-buttons/
- https://developers.cloudflare.com/workers/platform/limits/
- https://developers.cloudflare.com/agents/platform/limits/
- https://developers.cloudflare.com/durable-objects/platform/pricing/
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/r2/pricing/
- https://openrouter.ai/docs/
