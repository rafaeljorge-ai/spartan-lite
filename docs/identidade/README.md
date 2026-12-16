# Identidade visual Spartan

Direção v0.2.0 proposta para avaliação. Spartan é a marca principal. Lite identifica a edição gratuita e aparece em escala menor, embaixo ou ao lado do nome. Pro identifica a edição por assinatura. A assinatura e o sistema visual atuais ainda precisam de protótipo e aceite visual.

## Assinatura

O símbolo é um S desenhado como percurso contínuo, com um ponto de referência. Na assinatura, combine o símbolo com **Spartan** em destaque e **Lite** menor logo abaixo ou ao lado. Use a fonte do sistema, peso 650 e espaçamento de −0,04 em no nome principal. Reserve pelo menos um quarto da largura do símbolo ao redor da assinatura. Use o símbolo sozinho a partir de 16 px e deixe o nome por extenso no cabeçalho, login e instalação. Pro pode usar a mesma assinatura, com identificação de edição discreta nas áreas de conta.

- [Símbolo vetorial](assets/simbolo.svg) em verde mineral para fundo claro.
- [Ícone da PWA e favicon](assets/icone-pwa.svg) em verde claro sobre grafite. O fundo ocupa toda a tela do ícone. A área do desenho cabe na região segura central para recortes.
- [Ícone de 192 px](assets/icone-192.png) e [ícone de 512 px](assets/icone-512.png) para o manifesto. O SVG serve como fonte dos dois.

## Tipografia e cor

A pilha nativa mantém os arquivos leves e usa a fonte de interface disponível no dispositivo. Peso 400 para leitura, 500 para rótulos e 600 a 650 para títulos. Use algarismos tabulares para cargas, tempos, distâncias e histórico.

| Papel | Tamanho | Altura de linha |
|---|---:|---:|
| Rótulo | 14 px | 20 px |
| Texto | 16 px | 24 px |
| Título de grupo | 20 px | 26 px |
| Título de tela | 28 px | 34 px |
| Número ou título em destaque | 40 px | 44 px |

Use [os tokens CSS](tokens.css) para tema, escala e componentes. Grafite e branco mineral formam as superfícies. O verde mineral sinaliza ação e foco. Estados de sucesso, atenção e erro sempre incluem texto ou ícone. O contorno `--sl-edge` serve para limites de controles quando eles dependem da borda para ser reconhecidos.

## Aplicação na PWA

- Use uma ação primária por tela. Em um treino, dê prioridade à próxima atividade e deixe o histórico logo abaixo.
- Use alvos de interação de pelo menos 44 × 44 px, foco visível, tipografia em rem e espaçamento em múltiplos de 4 px.
- Use raio de 12 px em controles e 20 px em painéis. Divisórias discretas organizam o histórico.
- Use ícones de traço consistente, acompanhados de rótulos nos controles principais. Respeite a preferência por movimento reduzido.

Abra a [prancha navegável](index.html) no navegador para alternar o tema e conferir a marca em um exemplo de painel com dados simulados. A prévia usa os mesmos tokens e assets, sem dependências web.

Referências para hierarquia, legibilidade e uso semântico da cor. [Tipografia no Apple HIG](https://developer.apple.com/design/human-interface-guidelines/typography), [cor no Apple HIG](https://developer.apple.com/design/human-interface-guidelines/color).
