# Spartan | Plano técnico de entrega

## Serviço hospedado aprovado em 17/12/2026

[Plano aprovado](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md). Ordem vigente para o serviço hospedado: conta e isolamento, rotina persistente, coach com cotas, Stripe em sandbox, beta e lançamento. O roteiro anterior preserva os requisitos da distribuição independente.

## Referência original para instalação independente

**Versão do plano** v0.1.0 · 16/12/2026 · aprovado em 16/12/2026.

**Resultado** um adulto iniciante instala sua própria PWA, controla dados e gasto de IA e acompanha treino, corrida e alimentação. O assistente usa o histórico para apoiar rotinas e propor ajustes que o dono pode revisar.

**Base** [Produto](PRD.md) · [Arquitetura](ARCHITECTURE.md) · [Instalação](SETUP_WIZARD.md) · [Aceite e evidências](ACCEPTANCE_TESTS.md) · [Estado atual](../STATUS.md).

## Direção de produto proposta em 16/12/2026

A solicitação de separar Spartan Lite gratuito e Spartan Pro por assinatura amplia a decisão de produto aprovada anteriormente, que tratava de uma instância pessoal. A [nova spec](superpowers/specs/2026-12-16-spartan-lite-pro-product-plan.md) é a fonte da divisão de edições, experiência e etapas comerciais. Até haver aceite dessa proposta, as tarefas existentes abaixo descrevem apenas o histórico técnico aprovado. A cobrança, o serviço hospedado e dados de clientes não estão autorizados nem implementados. Reconciliar o roadmap antigo após a decisão de produto, sem iniciar trilha comercial por inferência.

## Fases e marcos

| Fase | Entrega | Saída da fase |
|---|---|---|
| 1. Discovery | Público, cenário de uso, primeira jornada e limites | PRD registra PWA em PT-BR para adulto recreativo, código aberto, dono único e Cloudflare Free como meta a provar |
| 2. Experiência e arquitetura | Protótipo navegável de primeiro acesso, painel e registro. Specs, planta, dependências e destino de homologação | Avaliação da identidade e dos fluxos em 1440 e 390 px. DE ACORDO único sobre spec e plano. Autorização de ambiente registrada à parte |
| 3. Implementação | P0 instala e registra. P1 sustenta a rotina. P2 amplia modalidades. P3 acompanha a evolução. P4 prepara distribuição | Cada fatia passa pelo aceite e demonstração abaixo, com dados fictícios por padrão |
| 4. Verificação | Integração e aceite da versão candidata. Verificação acompanha cada incremento desde P0 | Matriz de aceite com evidências por ambiente, revisão proporcional e bloqueantes resolvidos |
| 5. Deploy e pós-deploy | Homologação e, com autorização aplicável, distribuição OSS e smoke do fluxo anunciado | Versão, commit, destino e evidências conferidos. Notas, rollback, monitoramento e próximo passo registrados |

## Spec transversal

- **Instalação e dono** · Uma instância por pessoa. O dono instala, administra sua instância e usa a PWA. Configurações de instalação e recuperação ficam em área própria. A jornada passa pelo navegador, com GitHub e Cloudflare conforme o fluxo efetivamente provado. Telegram é pulável e revogável.
- **Plataforma** · React/Vite, TypeScript, Hono e Agents SDK no mesmo Worker. D1/Drizzle é fonte de verdade dos registros. Durable Objects SQLite mantém estado de execução e agendamentos. O produto-base funciona sem VPS, domínio, terminal, SMTP ou plano pago obrigatório.
- **IA e custo** · OpenRouter com chave do dono, seleção interna e chamada de validação com custo informado antes de prosseguir. Permissões de ferramenta, entradas, persistência e cotas são validadas no servidor. Fixar limites de custo e iterações antes do primeiro teste com cobrança. Medir consumo, tratar concorrência e manter registro manual, consulta e exportação quando a IA falhar.
- **Privacidade e saúde** · Coletar o mínimo, impedir exposição pública e exigir consentimento antes de transmitir dados sensíveis. Histórico acessível apenas ao dono, exportável e removível. Sem diagnóstico, prescrição, porcentagem de gordura por imagem ou alteração clínica automática. Ajustes relevantes são propostos, versionados e confirmados.
- **Experiência** · Marca própria a partir da [prancha v0.1.0](identidade/README.md), com aprovação visual pendente. O protótipo separa instalação, configurações e rotina. Estados cobrindo carregamento, vazio, falha, retomada e sucesso real. PWA instalável em iOS e Android, com testes em aparelhos reais antes da distribuição.

## P0 | Walking Skeleton e piloto de instalação

**Jornada** · Um iniciante provisiona a instância, assume a conta com segurança, configura a IA e salva um exercício que reaparece em nova sessão. Também consegue registrá-lo manualmente e exportar ou remover seus dados.

| Fatia | Spec e demonstração | Aceite e dependência |
|---|---|---|
| P0.1 Esqueleto | Abrir a PWA e confirmar comunicação com a API de saúde e identificação do build. Simular a jornada de configuração em 1440 e 390 px | Build, smoke e rotas base. Inicia após aprovação do plano. O aprofundamento das telas segue a avaliação da experiência |
| P0.2 Persistência | Salvar registro sintético em D1, ler de novo em nova sessão e comprovar que o estado de execução em DO sobrevive ao reinício | Fragmentos de A07, A08, A14. Depende de P0.1. Prova local com migrations versionadas |
| P0.3 Prova no Free | Usar conta recém-criada para provisionar D1 e DO, aplicar migrations, criar segredo por instalação e abrir `workers.dev`. Ensaiar reexecução e falha de migration | A01 a A03, A18. Depende de P0.2 e da autorização de homologação. App fica fechado até validar schema e mecanismo de primeiro acesso. Prova exclusivamente sintética |
| P0.4 Conta e recuperação | Assumir a instância com credencial de instalação de uso único, entrar, sair e recuperar acesso por código. Validar passkey no domínio efetivo e usar a opção de senha com códigos se o ensaio inviabilizar passkey | A04, A05 e A16. Depende de P0.2 e usa a prova de bootstrap de P0.3. Testar duas tentativas simultâneas de claim e revogação de sessões |
| P0.5 Registro com e sem IA | Registrar o mesmo exercício via formulário e via ferramenta autorizada e listar dados em nova sessão. Exportar a base do dono e comprovar exclusão confirmada com dados sintéticos | A06 a A09 (texto), A15 a A17 e A20 (núcleo). Depende de P0.4. Primeiro com simulação, depois OpenRouter real dentro do limite autorizado |

| Fatia | Spec e demonstração | Aceite e dependência |
|---|---|---|
| P0.6 Telegram opcional | Pular, vincular e revogar o bot. Demonstrar conversa privada, segredo de webhook, código único com validade e repetição sem duplicar gravações | A10 e A11. Depende de P0.4 e integra o fluxo P0.5. A PWA continua disponível durante falha do bot |
| P0.7 PWA e continuidade | Instalar em iPhone e Android. Fechar o app e observar alarme de teste sem envio real. Atualizar sobre histórico existente e ensaiar restauração isolada | A12 a A14 e A21. Depende de P0.3 e P0.5. Verifica cache sem dados sensíveis e reexecução segura |
| P0.8 Piloto | Uma pessoa do público segue as instruções por conta própria até o primeiro exercício salvo. Medir tempo após contas e créditos, etapas e pontos de abandono | A19 e jornada P0 em conta nova. Depende de P0.1 a P0.7. Meta de até 10 min, ainda não medida. Botão de instalação fica para P4 |

**Decisão de avanço** · Se a conta nova exigir plano pago, terminal, configuração manual de recursos ou abertura insegura do primeiro acesso, registrar evidência e parar a promessa de instalação. Avaliar alternativa compatível com as restrições. Mudança de arquitetura ou da promessa volta a Rafael.

## P1 | Registro e progresso no dia a dia

Prévia de experiência antecipada a pedido de Rafael. Aceite visual em 390 e 1440 px com treino pronto, séries marcáveis, refeições, hidratação com saldo, tendência do sono e coach com respostas por toque. Simular em memória até a integração autenticada de P0. Avaliar estados vazios, conclusão, desfazer e atualização do resumo.


| Fatia | Spec e demonstração | Aceite e dependência |
|---|---|---|
| P1.1 Onboarding e plano | Definir objetivo, agenda, experiência, preferências e limitações. Revisar e confirmar plano inicial com histórico de versões | A20 e A22. Depende do piloto P0. Consentimento por finalidade e triagem antes de sugestões |
| P1.2 Treino | Iniciar rotina, registrar séries, carga, repetições, RIR, presença e dor. Retomar sessão e consultar histórico | A15 e A22. Depende de P1.1. Catálogo inicial com origem registrada e edição consistente |
| P1.3 Alimentação e evolução | Registrar refeição por texto ou manualmente, revisar estimativa e corrigir porções e macros. Acompanhar metas, peso e evolução | A17, A22 e A23. Depende de P1.1. Alimentação e progresso podem evoluir em paralelo com P1.2 após estabilizar os contratos |

## P2 | Corrida, imagens e avaliação

| Fatia | Spec e demonstração | Aceite e dependência |
|---|---|---|
| P2.1 Corrida | Planejar e registrar distância, duração, ritmo, esforço e frequência cardíaca quando informada. Ver evolução com propostas conservadoras | A24 e A20. Depende de P1.1. Pode avançar enquanto a modalidade de imagens é avaliada |
| P2.2 Foto de refeição | Confirmar consentimento e custo, receber estimativa editável e salvar só após revisão | A09 (visão), A23 e A25. Depende de P1.3 e rota de visão aprovada. Desabilitar se não houver provedor compatível com privacidade e orçamento |
| P2.3 Avaliação e evidências | Acompanhar peso e medidas. Se habilitado, anexar fotos padronizadas e documentos privados para resumo educacional com fonte, data e incerteza | A16, A17, A20 e A25. Anexos dependem de storage privado validado, retenção e descarte. R2 opt-in somente após verificar requisitos. Biblioteca com material permitido, fonte e versão |

## P3 | Acompanhamento proativo

| Fatia | Spec e demonstração | Aceite e dependência |
|---|---|---|
| P3.1 Check-ins e lembretes | Ativar, ajustar fuso e silêncio e cancelar notificações. Mostrar estado real de envio e suprimir duplicatas | A12 e A26. Depende de P0.7 e do canal autorizado. Extensões Telegram usam texto simples como fallback |
| P3.2 Revisão de evolução | Ver resumo semanal com treino, refeições, corrida e sono quando registrado, lacunas explícitas e proposta de ajuste em ciclo de 4 a 6 semanas | A20 e A26. Depende de P1 e dos módulos de P2 presentes. Aplicar ajuste após aprovação, preservar versão anterior e registrar origem |
| P3.3 Extensões opcionais | Mensagens enriquecidas ou Mini App somente com valor comprovado após o piloto | A11 e A26 quando incluídas. Mini App exige validação de identidade no servidor. Ficam fora do caminho crítico |

## P4 | Distribuição OSS e operação

| Fatia | Spec e demonstração | Aceite e dependência |
|---|---|---|
| P4.1 Candidata | Congelar os módulos incluídos e repetir instalação Free e upgrade com dados fictícios. Conferir quotas, latência, consumo, recuperação, falhas de provedor, licenças, privacidade e ausência de telemetria do mantenedor | A27 com evidências P0 vigentes e aceite dos módulos escolhidos. Capacidades opcionais sem evidência ficam desabilitadas e constam nas notas |
| P4.2 Publicação | Preparar versão, botão de instalação, guia inicial, rollback e notas a partir do changelog. Na instância autorizada, validar saúde, build, primeiro acesso e smoke da jornada entregue | Depende de P4.1, destino conferido e autorização. Liberar botão e distribuição depois do smoke. Registrar data, SHA, conta/plano, `workers.dev`, custos observados, tag, release, STATUS e alertas |
| P4.3 Operação | Acompanhar saúde, falhas de instalação, quotas e regressões sem telemetria do mantenedor. Em falha, suspender distribuição da candidata e aplicar rollback compatível com o schema | Depende de P4.2. Repetir instalação e upgrade nas releases aplicáveis. Restauração de dados reais tem autorização própria. Cada dono opera sua própria cópia |

## Gates e autorizações

- Mudança de risco 2 em auth, dados, IA, custo, migração, publicação ou infraestrutura exige testes focados, revisão independente com conformidade e os 15 pontos de segurança, correções e um gate completo antes do merge. Aplicar TDD às regras, APIs e bugs. Em nível 1, validar a jornada, lint e tipos. Prévia documental ou visual recebe validação proporcional.
- P0.1 introduz gate local com tipos, lint, testes, detector de segredos, dependências/código sem uso e smoke. CI automático leve em PR. Suite de navegador inteira uma vez por incremento antes da publicação. Evidências do commit na matriz e no PR, com STATUS atualizado só em marcos.
- Plano cobre a execução até merge após DE ACORDO. Para cada publicação identificar conta/recurso Cloudflare, plano, ambiente, `workers.dev`, versão e escopo no registro de destino. Registrar a validação do destino adequada a Workers antes do primeiro deploy. Sem destino validado e autorização aplicável, os trabalhos locais seguem e a publicação fica pendente. Teste pago, uso de credencial fora do fluxo, mensagem real e ação em dados reais seguem autorizações próprias.

## Referências para a prova de viabilidade

- O botão da Cloudflare documenta provisionamento automático de D1 e DO e admite comandos de deploy personalizados. A criação do segredo único, reexecução e readiness ainda precisam de prova no Spartan Lite. [Deploy Buttons](https://developers.cloudflare.com/workers/platform/deploy-buttons/) · [Migrations D1](https://developers.cloudflare.com/d1/reference/migrations/)
- Workers Free comporta Durable Objects SQLite. Confirmar consumo combinado do Worker e do agente. Ensaiar Time Travel/restauração em base sintética e documentar retenção de backups e exclusões. [Workers Pricing](https://developers.cloudflare.com/workers/platform/pricing/) · [Agents Limits](https://developers.cloudflare.com/agents/platform/limits/) · [D1 Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/)
- Seleção automática de modelo depende de capacidade de ferramenta, política de dados, rota e preço verificados. Em Telegram, validar segredo do webhook e identidade do dono no servidor. [OpenRouter Tools](https://openrouter.ai/docs/guides/features/tool-calling) · [OpenRouter Privacy](https://openrouter.ai/docs/guides/privacy/data-collection) · [Telegram Bot API](https://core.telegram.org/bots/api#setwebhook)
