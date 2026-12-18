# Architecture — Modular Monolith, Workers-first

## Serviço hospedado aprovado em 17/12/2026

[Plano aprovado](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md). Worker Hono com sessão validada antes de qualquer operação. D1 exige conta na chave e em toda consulta. Durable Objects por conta. Stripe recebe apenas referências comerciais. OpenRouter recebe contexto autorizado com limite de custo. Separar segredos e dados de teste e produção. Validar restauração isolada e revogação de sessões antes da abertura.

### Lite local

A entrada de teste `worker/lite.ts` exige localhost e origem configurada. O Worker padrão permanece separado. A instalação temporária aplica as migrations no D1 local antes de servir. WebAuthn exige verificação do usuário e chave detectável. O servidor persiste apenas a chave pública e metadados da credencial. Sessão de sete dias com cookie HttpOnly, Secure e Strict. Desafios aleatórios valem cinco minutos e são consumidos uma vez. A recuperação exige o código privado e uma nova chave verificada. A troca invalida sessões, credenciais e código anteriores em lote atômico.

O servidor deriva a conta da sessão. Séries, refeições, água e sono ficam em D1 por conta, data e item. A exportação e a exclusão abrangem os registros da rotina. Excluir a conta inteira é um fluxo distinto ainda pendente. Acesso real requer origem estável, isolamento de ambientes, proteção contra abuso, limpeza de registros expirados, retenção definida e restauração ensaiada. Mudança de domínio pode exigir novas chaves de acesso.

### Roteamento de texto do Pro, versão 1

O servidor valida a sessão e a assinatura, limita o contexto ao autorizado pela pessoa e exige consentimento para os dois modelos. Envia texto a `anthropic/claude-haiku-5.5`. Apenas HTTP 429, 502, 503 ou 504 permitem uma tentativa separada com `openai/gpt-6-luna`. Não repetir automaticamente após timeout local, recusa de segurança, crédito insuficiente, erro de autenticação ou formato inválido. Nenhuma ferramenta é executada pelo cliente de texto.

Aplicar [restrições do OpenRouter](https://openrouter.ai/docs/guides/routing/provider-selection) para negar coleta, exigir retenção zero e limitar preços. Sem rota compatível, manter o modo manual. Reservar por conta e tentativa antes de transmitir, sem persistir conteúdo na contabilidade. Distinguir reserva conservadora do valor faturado. A janela e o teto comercial serão definidos após medir o uso. Medir também taxas adicionais e validar custo efetivo antes de ativar chamadas reais.

## Referência original para instalação independente

## Boundaries
```text
React/Vite PWA --- HTTPS ---> Hono API (one Worker) <--- Telegram Bot webhook
                                 |
                            auth + policy
                                 |
                        Spartan Agent (Agents SDK)
                       /       |           \
                tools      knowledge      schedulers
                /             |               \
          D1/Drizzle      licensed docs   DO alarms/Cron
           |                          \
      domain records                  private R2 optional
                                 |
                      OpenRouter (user-funded BYOK)
```
Use Cloudflare Vite plugin Static Assets for the SPA/API in a single deployment; `workers.dev` URL is sufficient. Confirm Agents SDK compatibility and DO billing/limits on a new Free account.

## Source of truth
D1 relational records, migrations, audit and versioned plans:
- `owners`, `sessions`, `recovery_codes`, `integration_links`, `encrypted_credentials`
- `goals`, `assessments`, `plan_versions`, `exercise_catalog`, `workout_sessions`, `exercise_sets`
- `running_sessions`, `food_entries`, `food_items`, `measurements`, `attachments`
- `daily_checkins`, `coach_jobs`, `weekly_reports`, `audit_events`
- Migrations and backups/export. No sensitive data in agent prompt logs by default.

Durable Objects SQLite stores per-owner agent runtime state/checkpoints/alarms, not the only copy of clinical or workout records. Explicitly define consistency, retries and idempotency. There is one owner per installation.

## Modules
`identity`, `installation`, `integrations/openrouter`, `integrations/telegram`, `agent`, `onboarding`, `training`, `nutrition`, `running`, `assessment`, `health_education`, `recovery`, `coach`, `reporting`. Each has domain/service/storage/tool schema and tests; no premature microservices.

## LLM routing (invisible to user)
Use versioned allowlist from OpenRouter model catalogue with explicit caps and verified:
- Tools / structured output: for training log and agent tools.
- Vision and document support: only when necessary and with consent.
- Provider data-retention policy and region: must be surfaced when health data is involved.
- Pricing and token budgets: cap context, iterations, output; never silently upgrade cost.
- On unavailable model/credit: pause AI features but allow manual data entry and export.
No untested model ID should be permanently hardcoded as a universal default.

## Telegram integration
Required BotFather token is user-generated; server `getMe` verification; `setWebhook` with secret token; create expiring pairing code from authenticated PWA; reject unauthorized chat IDs; do not leak sensitive information in groups. Rich messages/widgets are optional progressive enhancements with plain-text fallback. Server validates Mini App initData if added.

## Threats and mitigations
First-run account theft: unpredictable bootstrap credential and atomic claim.
Stolen BYOK key: AEAD server-side at rest with independent encryption secret; restrict outputs/logging.
Prompt injection: treat messages, images, exam PDFs and model text as untrusted; every tool checks authorization/inputs.
Webhook replay or spam: verify header, idempotency on update_id, rate limits.
Health-data leakage: storage private, explicit consent before sending to AI, deletion/export, no maintainer telemetry.
Unbounded costs: per-day budget, tools/timeouts, circuit breakers and provider pricing audit.
Agent misinformation: clinical policy, evidence source and uncertainty, user approval for consequential adjustments.

## Decision records
ADR-001 Workers rather than Vercel for target one-account one-click install (pending POC).
ADR-002 Cloudflare Agents SDK rather than Agno because TS/Workers native (pending runtime benchmarks).
ADR-003 D1 + DO state; R2 optional only after no-payment Free activation tested.
ADR-004 No mandatory email; recovery by independently verified recovery codes.
ADR-005 PWA first; Telegram optional, shared backend.

## Hosted Lite 0.3.0

The first production release uses a separate Workers entry point and the same React assets. Only the approved HTTPS origin enters the account UI in production. The public flow requires adult consent for personal tracking. WebAuthn challenges last five minutes, and session cookies last seven days. D1 holds account-scoped records and immutable plan snapshots. The session determines the account. The database serializes the pilot limit, write budget and erasure. Export and deletion remain outside the daily write quota. Account deletion revokes credentials, recovery proof and sessions. The device owner manages the local passkey.

For maintainers only, run the gate and merge before using `python3 scripts/workers.py publish` from clean main. The script validates the approved Worker, account and D1, checks for a recovery bookmark, applies migrations and builds before the first deploy. It refuses to replace an existing Worker. No secrets belong in Git. The default Wrangler config is a demonstration and must not be deployed. D1 Time Travel on Free provides a seven-day recovery window. The gate exercises a logical restore into separate SQLite memory with fictitious records. Restoring a real D1 database requires separate approval and reconciliation of erasure requests. On a failed first release, disable only the Spartan workers.dev route and preserve D1 for diagnosis. On subsequent releases use an earlier compatible Worker version. Check Workers CPU, requests, errors and D1 rows in the Cloudflare dashboard. Never auto-upgrade.
