# Spartan Lite e Pro: spec de produto e plano

**Estado** aprovado em 17/12/2026.
**Objetivo** transformar o protótipo atual em um rastreador Lite útil e definir uma evolução Pro sustentável, com interface profissional e identidade Spartan.

## Jornada e proposta

A pessoa abre o app no celular e vê o treino atribuído, registra séries com toques, marca refeições e hidratação sem digitar. Os dados continuam disponíveis depois de fechar e abrir o app. Na edição Pro, um coach consulta somente os registros autorizados, pergunta e explica tendências. Ele propõe mudanças para revisão. A pessoa decide antes de atualizar o plano.

**Decisão** Spartan Lite é grátis, individual e útil sem IA. Spartan Pro é uma assinatura para o serviço gerenciado, inicialmente diferenciada pelo coach contextual e análises. A arquitetura deve manter edição, entitlement e dados exportáveis. Não anunciar preço, serviço hospedado, uso de dados ou integração de pagamento antes de fechar esses contratos e validar custo real.

## Limites e aceite

- A marca é **Spartan**. **Lite** identifica a edição, em tamanho secundário. A tela Hoje começa com treino, refeições e água. Sono pode ser ativado como acompanhamento secundário.
- Lite inclui treino previamente montado/editável, séries marcadas por toque, refeições rápidas, água, metas visíveis, histórico, exportação e exclusão. Funciona sem IA e sem assinatura.
- Pro acrescenta conversa com IA baseada no plano e no histórico consentido, resumos e propostas de ajuste. Exige autenticação, autorização por ferramenta, limite de uso/custo, origem visível, confirmação humana e fallback manual.
- Dados de saúde pertencem à pessoa. Cancelamento preserva acesso de leitura e exportação por período definido, com exclusão clara. Detalhar retenção, cobrança, reembolso, região e suporte antes de cobrar.
- Sem diagnóstico, prescrição, alterações automáticas de treino/nutrição ou alegação clínica. Não transmitir registro de saúde para modelo sem consentimento explícito e informação compreensível.
- UX aprovada em protótipo funcional nos tamanhos 390 e 1440 px e depois em aparelhos reais. Alvos de toque acessíveis, vazio, carregamento, erro, sem rede, limite Pro e cancelamento cobertos.

## Plano ponta a ponta

| Etapa | Entrega utilizável e aceite | Dependências |
|---|---|---|
| 0. Decisão de produto | Aprovado em 17/12. Uma PWA hospedada com contas individuais, Lite gratuito e Pro por assinatura. Desenhar limites Lite/Pro, propriedade/exportação, cancelamento e suporte. Sem preços inventados. | Revisão desta spec |
| 1. Marca e experiência | Aplicar assinatura Spartan com Lite secundário, sistema visual, tela Hoje focada e telas de treino, alimentação, água, histórico, conta e apresentação Pro. Protótipo com dados fictícios em 390/1440, acessibilidade e avaliação antes da implementação. | Etapa 0 |
| 2. Lite confiável | Plano e catálogo de exercícios carregados, marcar/desfazer série, retomada de sessão, refeições, hidratação com meta configurada, histórico persistente, exportação e exclusão. Sono opcional. Comprovar jornada após reload e nova sessão. | Modelo de dados e contrato de registros |
| 3. Instalação e conta | Instalação sem terminal conforme promessa escolhida, bootstrap privado, autenticação e recuperação, migrations automáticas, backups/restore e smoke em instalação nova e upgrade. Estado de pronto reflete checagens reais. | Prova Cloudflare e decisão de hospedagem |
| 4. Lançamento Lite | Publicar primeiro a rotina gratuita sem IA, cobrança ou cartão. Testar primeira entrada, recuperação, retomada, exportação, exclusão e operação com isolamento. Medir retorno em 7 e 30 dias e custo com o primeiro grupo de até 100 pessoas. | Verificação Cloudflare, privacidade, backup e restauração |
| 5. Pro com IA | Entitlement no servidor, ativação/cancelamento, limites e medição. Coach lê somente registros permitidos, responde a pergunta e cria proposta estruturada. Revisão humana aplica ou rejeita. Manual continua funcionando em falha/cota esgotada. Avaliar precisão, recusas e custo em dados fictícios antes de dados reais. | Lite publicado, provedor, orçamento, privacidade e autenticação definidos |
| 6. Assinatura e operação | Integrar checkout, webhooks idempotentes, estado da assinatura, falha de pagamento e cancelamento. Testar renovação, reembolso, disputa e entitlement expirado. Política de dados, suporte, termos e privacidade revisados. | Decisão de preço, provedor, entidade e mercados |
| 7. Beta Pro fechado | Grupo pequeno testa onboarding, registro e coach com consentimento e suporte. Medir conclusão, erros, custo e qualidade de resposta. Corrigir bloqueantes e revalidar exportação, exclusão e restauração. | Segurança, legal, custo e operação prontos |
| 8. Lançamento Pro e evolução | Publicar edição e escopo exatos, documentação, versão e rollback. Verificar compra em sandbox e jornada publicada. Operar suporte, disponibilidade, custos, cotas e incidentes. Só adicionar Telegram, corrida, fotos, exames e automações após privacidade, custo e utilidade comprovados. | Aprovação de lançamento e destino validado |

## Ordem comercial aprovada em 17/12/2026

A primeira publicação é só o Lite. A pessoa cria uma conta privada sem configurar infraestrutura. O Lite mantém os dados e o uso manual após cancelamento do Pro. A fase seguinte depende de validar uso recorrente e custo por conta ativa. O piloto mede retorno a partir de um registro de rotina, sem transmitir o conteúdo de saúde a serviços de análise.

O Pro terá cobrança imediata pela Stripe. Aplicar R$ 10,00 de desconto somente na primeira fatura mensal elegível. Mostrar os dois preços e a data de renovação antes da confirmação. Para Pix Automático, validar mandato suficiente para R$ 19,90. Testar primeira compra, renovação, cancelamento e reativação sem repetir desconto. Sem trial. Cobranças reais permanecem desativadas até homologação e autorização operacional.

## Fatiamento inicial de implementação

1. **Lite vertical local**: definir schemas de exercício, sessão/série, refeição, hidratação e meta. Substituir estado volátil por API/armazenamento existente. Demonstrar marcar, reabrir e retomar. Sem novos serviços.
2. **Identidade e Hoje**: protótipo aprovado, marca Spartan/Lite, ação primária de treino, cartões rápidos para refeição e água, navegação responsiva e estados vazios/erro.
3. **Persistência e segurança da instância**: autenticação por pessoa e recuperação segura, exportação e exclusão, migration e restauração. Prova em instalação de teste antes de qualquer dado real.
4. **Contrato do coach**: permissões e schemas de ferramentas, instrução contextual baseada em fontes, resposta sem ferramenta, proposta pendente de aprovação, limites de chamadas/custo e auditoria sem conteúdo sensível desnecessário.
5. **Pro gate e cobrança**: somente após decisões da Etapa 0 e contratos de Pro. Entitlement verificado no servidor. Sandbox e idempotência de checkout/webhook.
6. **Beta e publicação**: suite funcional, segurança, UX real, instalação/upgrade, custo medido, suporte, rollback e release.

## Skills de trabalho

- `interface-design`, `emil-design-eng` e `revisao-ui` para marca de produto, hierarquia e validação responsiva.
- `writing-plans` e `subagent-driven-development` para fatias verticais com ownership de arquivos e interfaces.
- `react`, `typescript`, `zod`, `vitest` e `playwright` para aplicação, contratos e jornada.
- `auditar-seguranca` e orientação oficial do Cloudflare/OpenRouter para autenticação, dados de saúde, IA e infraestrutura.
- Antes da cobrança: documentação oficial atual do provedor escolhido e revisão de privacidade/termos apropriada ao mercado definido.

## Contrato aprovado em 17/12/2026

Uma aplicação multiusuário na Cloudflare. Cada pessoa entra sem instalar infraestrutura, informar chave de IA ou cadastrar cartão no Lite. A edição aberta continua disponível para instalação independente. O piloto comercial começa em PT-BR e BRL. O usuário registra ou confirma a origem do treino.

1. **Conta e Lite.** Validar sessão e isolamento antes de expor rotas de dados. Testar duas contas em D1, acesso cruzado recusado, reinício e recuperação. Entregar antes do Pro.
2. **Pro.** OpenRouter custeado pelo serviço dentro de cotas por assinatura, limites ainda sujeitos a medição. Exigir consentimento antes de transmitir dados. Cancelamento devolve ao Lite com histórico, exportação e exclusão.
3. **Stripe como único provedor.** Testar cartão e [Pix Automático](https://docs.stripe.com/billing/subscriptions/pix) em sandbox. Exibir Pix apenas se habilitado para o ciclo e autorizado pelo pagador. Nunca tratar Pix avulso como recorrente. Pro mensal por R$ 9,90 na primeira mensalidade e R$ 19,90 nas renovações. Sem trial e sem oferta anual neste lançamento. Nenhuma cobrança real autorizada.
4. **Aceite financeiro.** Mostrar preço, ciclo e renovação antes de confirmar. Vincular conta e cliente pelo servidor. Verificar assinatura do webhook sobre corpo original, deduplicar eventos e reconciliar com a Stripe. Testar repetição, eventos fora de ordem, recusa, expiração, estorno, disputa e cancelamento ao fim do período. Retorno do navegador não libera Pro.
5. **Publicação.** Confirmar conta e domínio Cloudflare, validar destino específico para Workers, custos e restauração. Homologar com dados sintéticos. Exigir privacidade, suporte e limites medidos antes de clientes reais. Plano pago, IA faturável e cobranças reais exigem autorização de gasto ou operação aplicável.

## Coach Pro aprovado em 17/12/2026

Spartan Lite permanece sem IA. O Pro usa exclusivamente o OpenRouter e escolhe o modelo no servidor. O principal é [Claude Haiku 5.5](https://openrouter.ai/anthropic/claude-haiku-5.5). A única contingência é [GPT-6 Luna](https://openrouter.ai/openai/gpt-6-luna). O Haiku 4.5 e aliases variáveis ficam fora da lista.

A consulta ao catálogo público em 17/12 confirmou a mesma tarifa padrão para ambos, US$ 0,10 por milhão de tokens de entrada e US$ 0,50 de saída. É uma referência por token. O custo por resposta depende do consumo e das tentativas. Revalidar os preços e a disponibilidade de rotas privadas antes de cada liberação.

Aceite do incremento interno da issue #13. Com Pro vigente, consentimento e orçamento, consultar Haiku 5.5 primeiro. Simular indisponibilidade e provar uma única tentativa de Luna com nova reserva. Impedir envio sem autorização ou saldo, repetição da mesma tentativa e excesso de orçamento sob concorrência. Validar com dados sintéticos. A homologação real depende de conta, orçamento aprovado e avaliação de segurança do coach. Registrar e exportar manualmente deve continuar disponível quando a IA falhar.

## Fora do primeiro lançamento

Telegram obrigatório, corrida, análise de fotos/refeições, exames, biblioteca clínica, ajustes automáticos, rede social, múltiplos coaches, métricas clínicas e promessa de disponibilidade sem validação. Mantê-los no roadmap condicionado ao aprendizado do beta.

## Demonstração de conclusão

Uma pessoa abre Spartan Lite no celular, encontra o treino pronto, marca uma série sem teclado, fecha e reabre e vê o dado preservado. Registra almoço e água por toque. Exporta os dados. Em uma conta Pro de sandbox, pergunta ao coach sobre o próprio histórico sintético, recebe uma resposta com origem e uma proposta de ajuste, aprova ou rejeita, e continua registrando manualmente quando o serviço de IA está indisponível.
