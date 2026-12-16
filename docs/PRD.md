# Product Requirements Document — Spartan Lite v0.1

## User
Adult recreational exerciser with zero programming knowledge. One private instance per person; optional Telegram. Owner controls data and LLM spending.

## Core promise
Install online, enter OpenRouter key, optionally link Telegram, then use an intelligent coach from a PWA. Hosting should remain within Free allowances **if technically possible**, not a guaranteed right or unlimited service.

## No-choice defaults
- No "economic/balanced/advanced" model screen.
- One LLM provider OpenRouter, with capability- and budget-aware automatic selection.
- No custom-domain, external SMTP, email, paid billing plan or Telegram prerequisite.
- Secure passkey or password + offline one-use recovery codes; final choice depends on tested library/Workers compatibility.
- Friendly PT-BR copy and accessible error recovery; advanced diagnostics hidden behind an optional screen.

## Functional scope
**P0 installation:** deploy, provision, claim owner, login/logout/recovery, OpenRouter validation, persistent agent tool, tests and logs.
**P0 Telegram optional:** user creates bot via BotFather (cannot bypass that human authorization), pastes token, system validates getMe and webhook, links owner with expiring code; optional PWA remains functional.
**P1 onboarding:** goals, health screening, experience, availability, exercise preferences, limitations, consent; initial plan preview requiring user confirmation.
**P1 training:** routines, load/reps/sets/RIR/attendance/pain; rest timers and progress, full history.
**P1 nutrition:** meal text/photo input, approximate portions and macros, editing, day/week summaries; no nutritional prescription.
**P2 running:** planned/effective pace, distance, duration, perceived effort, HR zones; conservative progression.
**P2 physical assessment:** serial weight, waist, photos (front/side/back under controlled conditions), optional lab uploads, evidence summary with clinical limitations.
**P2 coaching:** daily opt-in check-ins, missed-week prompts, weekly report, pattern hypotheses about time and performance, 4–6-week plan-review proposals.
**P3 experience:** charts, PWA install, Mini App reuse of same frontend, exports/deletion.

## Healthcare boundary
Educational guidance only; clinical symptoms, lab interpretation, supplements/hormones and stimulant products require safety checks and suitable medical referrals. Never estimate exact body-fat percentage from photos or claim diagnosis. Neither coach nor medical professional is replaced.

## Agent capabilities
Tool-calling, structured historical state, grounded knowledge, event-triggered jobs, explainable proposed changes. Do not add complex multiagent orchestration until benchmarked against simple single-agent baseline.

## User experience success criteria
- Fresh Cloudflare Free account, no code or terminal.
- Setup wizard in PT-BR, no model decisions; recoverable errors.
- Target <=10 min after external account creation and key funding (an aspirational UX goal, not demonstrated).
- Persist exercises across devices/session restarts.
- Telegram optional and reversible.
- Health records encrypted and restricted; owner export/delete.

## Business and license
Apache-2.0 intended, source distribution subject to full LICENSE and dependency audit. A publicly promoted service hosted by the developer is **not** the same as each person's self-hosted copy and may create separate infra, privacy and operating costs.

## Rotina por toque (16/12/2026)

Ao abrir o painel, a pessoa já encontra o treino planejado. Exercícios, séries, cargas e repetições vêm preenchidos. Marcar e desfazer uma série, registrar refeições e água, informar o sono e responder ao coach dispensam teclado. O coach deve perguntar, interpretar respostas e mostrar o próximo passo com base nos registros. A prévia usa regras locais, histórico e meta de água fictícios. Na versão integrada, metas precisam de origem explícita e confirmação da pessoa.
