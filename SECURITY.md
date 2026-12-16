# Security Policy — draft

Spartan Lite handles potentially sensitive health and behavioral data. **No real health documents or private photos should be uploaded before access controls and privacy tests are complete.**

## Reporting a vulnerability
Until a private security contact is configured, do not post exploit steps, API credentials, or personal health records in public GitHub issues. Use GitHub's private vulnerability reporting feature if available or contact the repository maintainer privately.

## Priorities
- Owner bootstrap protected from public account takeover.
- One owner per deployment; signed secure sessions; passkeys/passwords + recovery tested.
- Encrypt OpenRouter and Telegram tokens using a unique server-held secret, rotate/revoke safely, never log them.
- Telegram webhook secret validation, one-time linking, replay protection, rate limiting.
- Private storage and signed access for attachments; consent before transmitting health data to LLM providers.
- Prompt injection defense: tool authorization and strict schemas at every boundary.
- Audit, export, deletion, retention and upgrade migration procedures.
- No production telemetry accessible to the source repository maintainer.

## Scope and compliance
Product is an educational training/nutrition assistant, not a clinician; it does not diagnose or prescribe medication. A privacy notice, data-processing disclosures and review for applicable LGPD requirements are prerequisites for public release.

No deployment/security audit has been completed yet.
