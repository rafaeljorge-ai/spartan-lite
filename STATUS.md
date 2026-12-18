# Spartan | 17/12/2026

## PAUSADO em 18/12/2026

Frente pausada por decisão do dono para respeitar o limite de 5 frentes ativas. O que está em produção segue no ar, sem mudança.

**Próximo passo ao retomar:** reler este STATUS, o plano aprovado em `docs/superpowers/specs/` e o último PR integrado; conferir branches e worktrees abertas antes de continuar.

[Plano aprovado](docs/superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md). Rafael aprovou Lite gratuito e Pro por assinatura em uma aplicação Cloudflare. Cobrança exclusivamente Stripe por cartão e Pix Automático. [Spartan Lite 0.3.0](https://spartan.mavik-ai-solutions.workers.dev) publicado em Cloudflare Workers e D1. Build c2e4733210d7, PR #21, tag v0.3.0. Sem alteração do plano da Cloudflare, cobrança ou IA.

O gate local passou com 85 testes, compilação, Gitleaks, restauração lógica isolada, migrações, recarga, cota e jornada no Chromium. O GitGuardian passou. O Actions não iniciou por bloqueio de faturamento. A checagem equivalente passou localmente.

Em produção, HTTPS e a API confirmaram o build. A API privada recusou acesso anônimo. Três contas sintéticas em contextos isolados com passkeys virtuais validaram cadastro, login, marcação de séries, recarga, alteração do treino e da meta, água, refeições, sono, exportação, recuperação com revogação da sessão anterior e exclusão. Todas as contas de ensaio foram removidas. Amostra inicial da API de métricas com 42 requisições e zero erros do Worker. Time Travel disponível. Sem alerta dedicado de Workers ativo. Sem restauração do banco real.

O piloto admite 100 contas, 120 alterações diárias por conta em UTC e 250 versões de plano. Cada treino tem três exercícios de três séries. Próximos passos operacionais incluem conferir passkeys em aparelhos físicos, acompanhar consumo, definir alertas e medir retorno após 7 e 30 dias. Não há promessa de gratuidade ilimitada.

Decisão comercial de 17/12. Primeiro o Lite gratuito na Cloudflare, sem IA ou pagamento. Depois o Pro por R$ 9,90 no primeiro mês e R$ 19,90 nas renovações, sem trial. Nenhum plano anual em oferta. A ativação da Stripe fica para a segunda fase.

Issue #15. Lite em localhost com Worker separado e D1 temporário. Chromium em 1440 e 390 px com chaves virtuais completou cadastro, marcação, recarga, logout, novo login e exportação. A recuperação móvel simulada preservou os registros e invalidou chave, sessão e código anteriores. Exclusão confirmada testada. O treino é de exemplo. Nenhum dado real autorizado. O processo local remove o banco de teste ao encerrar.

Em 17/12, a prova local da issue #11 passou com duas contas sintéticas em D1. O teste cobre sessões simuladas, marcação repetida, leitura e exclusão isoladas e reinício. A política de acesso Pro foi testada com faturas sintéticas. As duas provas são internas, sem rotas de cobrança ou dados de usuário no Worker público.

Issue #13, decisão final de 17/12. Claude Haiku 5.5 primeiro, GPT-6 Luna como única contingência via OpenRouter. Cliente interno com 25 testes simulados. A prova D1 local autorizou exatamente 8 de 16 reservas concorrentes com saldo para 8 e apenas 1 de 4 tentativas duplicadas. Janela diária UTC e reservas conservadoras por conta. Sem integração pública, custos reais, chamadas pagas ou homologação de IA. Antes de ativar, validar consentimento, segurança clínica, escopo dos registros, acesso Pro atualizado, retenção, custo efetivo e teto aprovado.

## Autorização da versão 0.3.0, issue #20

Rafael em 17/12/2026 autorizou “Mantém esse padrão e arrocha no desenvolvimento até o final e deploya o Spartan Lite na Cloudflare.” Escopo do piloto gratuito em spartan.mavik-ai-solutions.workers.dev, sem Pro e sem gasto novo. Não foi declarado prazo nem revogação. O verificador passou a conferir a zona e o subdomínio de Workers e recusou um destino divergente. Banco spartan-lite-prod criado sem migração destrutiva. Time Travel respondeu. Publicação e jornada remota verificadas acima.

## Prévia visual da issue #18

PR #19 integrado em 6dc3e43 após aprovação de Rafael. Entrada, navegação e painel de treino revisados. Chromium local confirmou temas claro e escuro de 320 a 1440 px, acesso à próxima série e revisão no fim do treino. A cópia anterior à recuperação ficou preservada no stash Spartan UI interrupted SSD before PR 19.

## Histórico do piloto de instalação independente

- [x] Product scope and architecture documented
- [x] Acceptance gates documented
- [x] P0.1 Scaffold React/Vite + Hono Worker and local smoke test
- [x] P0.2 Agents SDK + D1 + Durable Objects persistence
- [ ] P0.3 Real Cloudflare Free deployment and automatic provisioning/migrations
- [ ] P0.4 Secure owner bootstrap and recovery
- [ ] P0.5 OpenRouter key and tool execution
- [ ] P0.6 Optional Telegram linking
- [ ] P0.7 Background jobs, PWA and upgrade tests
- [ ] P0.8 Novice install test and deploy button

Rafael approved the [delivery plan](docs/IMPLEMENTATION_PLAN.md) on 2026-12-16 with “DE ACORDO”. The prototype uses the proposed independent identity. Review the running experience before final UI implementation.

Local milestone (issue #3, 2026-12-16). `bash scripts/gate.sh` passed with two API tests, typecheck, lint, Knip, Gitleaks, build, browser checks at 1440 and 390 px, and two isolated Wrangler starts. D1 returned one synthetic row after two writes and the Agent checkpoint survived restart. The UI keeps records only in memory. Costs and Free plan quotas remain unmeasured.

P0.3 local evidence (#9, 22d9815). bash scripts/persistence.sh passed with five local Worker starts. The test Worker refused readiness and writes without schema and after a broken upgrade. Repair and migration replay preserved one synthetic record and the agent checkpoint. This protection is confined to the test Worker. The UI still uses temporary data.

Publication request (2026-12-16): “bota pra concluir logo todo o desenvolvimento até o final e deployar no servidor.” Destination unresolved. The production preflight blocked because .mavik/deploy-target.json is absent. Confirm the target before creating resources. The current verifier expects SSH, IPv4 and Coolify and needs a provider-specific check for Workers. No paid plan, paid calls, live messaging or real health data authorized.

Next action: validate automatic provisioning, private bootstrap delivery, migrations, quotas and billing requirements on a confirmed fresh Cloudflare Free target before opening access. Do not mark P0.3 complete on local evidence alone.

Update this file after each milestone with commit, commands, actual results and next task.

### Prévia local v0.2.0

Rafael solicitou experimentar primeiro a rotina por toque. O painel inicial antecipa treino preenchido, refeições, água, sono e coach por regras com dados simulados. As marcações ficam em memória até recarregar. A configuração simulada continua acessível pelas configurações. Próxima validação de produto com Rafael no celular. P0.3 e integrações reais continuam pendentes.
