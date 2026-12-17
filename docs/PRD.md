# Product Requirements Document — Spartan v0.2

## User

Adult recreational exercisers use one hosted Cloudflare PWA with private accounts. Lite works without payment or provider keys. Pro includes metered AI. The self-hosted Lite edition remains optional.

## Editions
- **Spartan Lite**: free individual tracker. Today highlights the assigned workout, meals, and hydration. Quick taps record workout sets and daily habits. History, export, and delete remain available. Sleep is optional and appears only when the person chooses to track it. Lite must remain useful without AI or a paid plan.
- **Spartan Pro**: paid subscription. Includes the Lite tracker plus an AI coach grounded in the person's approved plan and saved history, natural-language questions and answers, weekly summaries, and reviewed adjustment proposals. The coach cannot silently rewrite a plan. Stripe exclusively handles card and Pix Automático in BRL. Validate cost limits and prices before launch.
- Keep the product architecture ready to gate Pro capabilities by entitlement, but do not ship fake subscription or AI states. Establish data ownership, export, cancellation, deletion, and degraded behavior before taking payment.

Lite launches first, free of charge and without AI or payment setup. Pro follows later through Stripe for R$ 9,90 in month one, then R$ 19,90 each month. No free trial.

## Hosted Pro coach

Only OpenRouter is permitted. Claude Haiku 5.5 is primary and GPT-6 Luna is the sole fallback. The server owns routing and spending limits. Lite remains usable without AI. See the [approved plan](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md) for eligibility and failure handling.

## No-choice defaults
- No "economic/balanced/advanced" model screen.
- One LLM provider OpenRouter, with capability- and budget-aware automatic selection.
- No custom-domain, external SMTP, email, paid billing plan or Telegram prerequisite.
- Secure passkey or password + offline one-use recovery codes; final choice depends on tested library/Workers compatibility.
- Friendly PT-BR copy and accessible error recovery; advanced diagnostics hidden behind an optional screen.

## Functional scope
**P0 installation:** prove deployment, provision, claim owner, login/logout/recovery, and persistence. The existing self-hosted single-owner track remains an engineering proof until the product edition decision is accepted.
**P0 Telegram optional:** user creates bot via BotFather (cannot bypass that human authorization), pastes token, system validates getMe and webhook, links owner with expiring code; optional PWA remains functional.
**P1 onboarding:** goals, health screening, experience, availability, exercise preferences, limitations, consent; initial plan preview requiring user confirmation.
**P1 training:** routines, load/reps/sets/RIR/attendance/pain; rest timers and progress, full history.
**P1 nutrition:** meal text/photo input, approximate portions and macros, editing, day/week summaries; no nutritional prescription.
**P2 running:** planned/effective pace, distance, duration, perceived effort, HR zones; conservative progression.
**P2 physical assessment:** serial weight, waist, photos (front/side/back under controlled conditions), optional lab uploads, evidence summary with clinical limitations.
**P2 Pro coaching:** opt-in check-ins, weekly report, pattern hypotheses about routine and performance, and 4–6-week plan-review proposals. Each proposed change is reviewable, sourced to recorded data, and approved before applying.
**P3 experience:** charts, PWA install, Mini App reuse of same frontend, exports/deletion.

## Healthcare boundary
Educational guidance only; clinical symptoms, lab interpretation, supplements/hormones and stimulant products require safety checks and suitable medical referrals. Never estimate exact body-fat percentage from photos or claim diagnosis. Neither coach nor medical professional is replaced.

## Agent capabilities
Tool-calling, structured historical state, grounded knowledge, event-triggered jobs, explainable proposed changes. Do not add complex multiagent orchestration until benchmarked against simple single-agent baseline.

## User experience success criteria
- Hosted signup requires no infrastructure account.
- Setup wizard in PT-BR, no model decisions; recoverable errors.
- Target <=10 min after signup (an aspirational UX goal, not demonstrated).
- Persist exercises across devices/session restarts.
- Telegram optional and reversible.
- Health records encrypted and restricted; owner export/delete.

## Business and license
Apache-2.0 intended, source distribution subject to full LICENSE and dependency audit. A publicly promoted service hosted by the developer is **not** the same as each person's self-hosted copy and may create separate infra, privacy and operating costs.

## Rotina por toque (16/12/2026)

Ao abrir o painel, a pessoa já encontra o treino planejado. Exercícios, séries, cargas e repetições vêm preenchidos. Marcar e desfazer uma série, registrar refeições e água, informar o sono e responder ao coach dispensam teclado. O coach deve perguntar, interpretar respostas e mostrar o próximo passo com base nos registros. A prévia usa regras locais, histórico e meta de água fictícios. Na versão integrada, metas precisam de origem explícita e confirmação da pessoa.

## Direção Spartan / Lite e Pro (16/12/2026)

Marca principal “Spartan”. “Lite” é o nome da edição gratuita, composto menor abaixo ou ao lado do nome. A tela Hoje prioriza treino, refeições e água em cartões acionáveis. Sono permanece opcional, recolhido em acompanhamento, para evitar disputar atenção com a rotina principal. A edição Pro apresenta benefícios e estado de assinatura com clareza, sem bloquear dados já registrados ou exportação quando a assinatura termina. A ficha completa da jornada e os critérios de aceite estão em [spec de produto e implementação](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md).
