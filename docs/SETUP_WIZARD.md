# Setup Wizard — novice-first

## Serviço hospedado aprovado em 17/12/2026

[Plano aprovado](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md). No serviço hospedado a pessoa cria uma conta e configura recuperação. Entra no Lite sem Cloudflare, OpenRouter ou pagamento. O fluxo de instalação abaixo é exclusivo da cópia independente.

## Referência original para instalação independente

## Prerequisites shown in plain PT-BR
- Conta GitHub (needed by the intended deploy-from-repo flow) and conta Cloudflare.
- OpenRouter account with usable key/credits: https://openrouter.ai/keys.
- Telegram account **only if** user wants its bot. BotFather: https://t.me/BotFather.
- No computer terminal, domain purchase, SMTP/Resend, server or model choice.

## Phase A — cloud install (owned by platform)
Click official **Deploy to Cloudflare** once the repo is deployable. Create copy of repo on user's account and provision resources. Investigate support for D1, Durable Objects, optional R2 and bootstrap secrets: Cloudflare's deploy button may require platform prompts/secret forms. Never say one-click is complete if additional steps are required. If R2 needs payment method, omit R2 from P0 and state exactly what features are unavailable.

## Phase B — secure claim
On first visit to private `workers.dev` URL:
1. Require a fresh high-entropy bootstrap credential issued during install (or alternative verified Cloudflare-only owner attestation). **A random person's visit must not seize the installation.**
2. Choose passkey (if supported and tested) or password, plus one-use printable recovery code(s). Store only salted hashes of recovery codes; rotate/revoke after use.
3. Close owner registration. Subsequent visits show normal login; account recovery must not rely on public 'reset administrator' endpoint.
4. If secure claim cannot be implemented without developer intervention on Free tier, mark installation flow as NOT READY. Do not ship insecure fallback.

## Phase C — OpenRouter
Show one field labeled 'Cole sua chave OpenRouter', link to key creation and a clear price warning for the test call. Validate server-side, encrypt and never echo full key. An internal, versioned router chooses a verified text/tools model. Test vision separately in POC; no 'cheap/balanced/advanced' question. Error messages for invalid key, insufficient credits, rate limit, privacy restrictions and provider outages.

## Phase D — optional Telegram
Display 'Usar também no Telegram?' with **Pular**.
If yes: display BotFather instructions, ask token, validate via getMe, set webhook with secret token, request authenticated owner to open bot and send single-use pairing code. Display bot username and success only after callback. Revocation/rotation button. If bot unavailable, web app stays fully functional.

## Phase E — human fitness onboarding
User enters goal, availability, activity level, preferences, known restrictions, recovery, nutrition preferences. Agent asks adaptive followups, proposes plan with cautions and requests approval. Photos/labs optional; don't require to finish basic setup. All data stored privately; consent before AI processing.

## Acceptance UI test
Ask a nontechnical person to record screen from zero-account install to first saved exercise, without instructions beyond in-product copy. Track dropoffs; measure whether a phone-only flow is actually achievable. Expected blockers: mandatory GitHub account, secrets provision UI, R2 billing, account ownership proof and bot creation.
