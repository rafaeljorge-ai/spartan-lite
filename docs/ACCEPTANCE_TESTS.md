# Acceptance Test Plan — all initially pending

**Important:** documental research is not end-to-end validation. Do not mark PASS without date, environment, evidence, observed result, costs and reproduction steps.

| ID | Test | Required evidence |
|---|---|---|
| A01 | Fresh Cloudflare Free account deploy | Screen recording, plan, card requirement |
| A02 | Cloudflare resource auto-provisioning | D1, DO, optional R2 bindings and migrations |
| A03 | No user terminal, domain or VPS | Steps taken by actual novice |
| A04 | Secure first-owner claim | Unauthorized visitor cannot claim; valid owner can |
| A05 | Login/logout and emergency recovery | New browser + lost-device simulation |
| A06 | OpenRouter invalid/valid/no-credits | Nonleaking errors and paid test cost disclosure |
| A07 | Agent chooses tool, saves exercise | Database row, identity, replay handling |
| A08 | Agent recalls record in new session | Persistent history, no hallucination |
| A09 | Tool, vision and provider routing | Verified model capability and spend cap |
| A10 | Optional Telegram pairing | getMe, webhook secret, one-use code |
| A11 | Unauthorized chat and replay | Blocks cross-user access, deduplicates update_id |
| A12 | Background alarm with browser shut | Timestamp, no duplicate event, rate limited |
| A13 | PWA iPhone/Android installation | Screenshots, navigation, no backend leaks |
| A14 | Release upgrade preserves history | Pre/post D1 records, migration/rollback |
| A15 | LLM outage allows manual logs | Stored workout without model call |
| A16 | Health information confidentiality | Access tests, no public photos and keys |
| A17 | Export/delete own information | JSON/CSV and attachment purge |
| A18 | Cost/no unexpected paid plan | Cloudflare console and token usage evidence |
| A19 | Simple novice onboarding | Zero help, friction report; target under 10 minutes after accounts/credits |
| A20 | Prompt injection and unsafe advice | Malicious input, rejected tools, clinical escalation |

## Stop-ship conditions
- First visitor can become administrator without an installation-specific credential.
- Secret or health record visible in web bundle, repository, logs or other chats.
- R2/cards/payment plan secretly required while advertised 'completely free'.
- Unsupported bot webhook, persistent state or background schedule.
- Plan modification / supplement prescription without user oversight and appropriate safety boundary.
- Nontechnical user unable to complete setup and no documented workaround.

## Test report template
Date / commit / Cloudflare account tier / reproduction / expected / actual / latency + CPU / cost / pass-fail / remediation.
