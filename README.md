# Monte o seu jogo · Montaggio

Página para o link da bio do Instagram. A pessoa monta o jogo do próprio negócio em 6 escolhas e joga uma demonstração de 2 minutos. No fim aparece um CTA grande para o WhatsApp da Montaggio, com a mensagem já preenchida com as escolhas e a pontuação.

Inspirado no "Monte o Seu Grande Dia" da Domi (telas com barra de progresso, uma escolha por tela, sem rolagem), no design system da Montaggio (papel, tinta, laranja, lime e cobalto; Bricolage Grotesque e DM Mono; moeda "+1 vida"; faixa "compra ✺ joga ✺ consome ✺ volta").

## Fluxo
1. Abertura: "O anúncio que se joga. Monte o seu."
2. Negócio: varejo, padaria/alimentação, restaurante/lanchonete, serviços, pet shop, beleza e cuidado. Os produtos do jogo mudam conforme a escolha.
3. Nome do negócio (2 a 20 caracteres). Aparece no placar, no jogo e no ranking.
4. Cor: 10 cores ou uma personalizada.
5. Mascote: 10 propostas diferentes geradas no Higgsfield (`assets/mascotes/*.webp`): Gatinho (fofo), Chefe (sério), Raposa (elegante), Atendente (humano), Sacolinha (desenho anos 30), Robô (3D), Ursinho (pelúcia), Pixel (pixel art), Herói (super-herói) e Formas (geométrico). A cor é escolhida à parte (11 opções, incluindo "igual à marca").
6. Modalidade: Chuva de produtos (segurar ◀ ▶), Corrida (PULAR), Toque rápido (tocar na tela), Empilha (SOLTAR).
7. Objetivo: fidelizar (cartão de carimbos), desconto (cupom de exemplo), premium (produto dourado + níveis), destaque (ranking top 3), lançamento (produto NOVO vale o triplo).
8. Ficha do jogo + Jogar + CTA de WhatsApp.

Partida: 40 s, 3 vidas. Quando acabam as vidas aparece "Simular uma compra (+1 vida)", que mostra o "uma compra = uma vida".

## Textos
As telas só têm título, opções e botões. Os textos menores de explicação (subtítulos, descrição das opções, caixas "Como funciona na Montaggio", avisos de tempo) foram tirados em 18/12/2026.

## Mascote no jogo
- Aparece em todas as modalidades segurando o último produto pego e dá um pulinho a cada acerto.
- Fala em balões: frase de abertura, propaganda do negócio a cada 6–8 s (usando o nome, o prêmio e a vantagem do tipo de negócio), frase do objetivo, comentários de acerto, combo, produto especial, erro e compra simulada.
- Também aparece na tela de escolha, na ficha, no início da partida, no fim das vidas, no resultado e na tela de fim do teste.
- As falas ficam em `mascotLines` no `config.js`. A mensagem do WhatsApp inclui o mascote e a cor.

## Trava de 2 minutos
- Conta só o tempo de partida rodando (`demoSeconds: 120`), somado entre as partidas, salvo no `localStorage` (`mtg_monte_v1`).
- Acabou: a partida termina e aparece a tela "Seus 2 minutos de teste acabaram" com o CTA do WhatsApp. Reabrir o link continua travado no mesmo celular.
- `?reset=1` zera o teste (para demonstrar ao vivo). Desligue com `allowResetParam: false`.
- É uma trava de navegador: quem limpar os dados do site ou trocar de navegador joga de novo. Para uma demonstração isso basta.

## Ajustes
Tudo no `config.js`: número e mensagem do WhatsApp, tempo do teste, tempo da partida, vidas, negócios e produtos, cores, textos das modalidades e dos objetivos, faixas de cupom/nível/carimbo e o ranking de exemplo.

## Arquivos
- `index.html`: telas e estilos, com CSP que só deixa rodar scripts do próprio site.
- `app.js`: lógica das telas e do jogo (JS puro + Canvas 2D, sem dependências externas).
- `config.js`: ajustes.
- `mascotes.js`: lista dos mascotes e a troca de cor no navegador.
- `mascotes-data.js`: os mesmos 10 WebP embutidos, para a troca de cor funcionar também abrindo o arquivo direto do computador.
- `assets/mascotes/`: os 10 mascotes (WebP com fundo transparente, 360 px de altura).

## Como os mascotes foram feitos
- Higgsfield, modelo `gpt_image_2_5`, 1:1. Cada mascote tem um estilo próprio; o que se repete em todos é a pose (de pé, de frente, mãos juntas na frente da barriga, onde o jogo coloca o produto), o fundo cinza liso e a regra de cor.
- A parte principal (pelo, roupa, avental, capa) foi gerada em **magenta puro (#FF00FF)**. O `mascotes.js` troca o magenta pela cor escolhida e mantém a sombra, então qualquer cor funciona sem gerar outra imagem.
- O fundo cinza foi removido por script (preenchimento a partir das bordas), recortado e convertido para WebP.
- Para trocar um mascote: gere no mesmo estilo com o corpo em magenta, tire o fundo e salve como `assets/mascotes/<id>.webp`.
- `icons.js`: ícones Lucide (licença ISC), só os usados.
- `assets/fonts/`: Bricolage Grotesque e DM Mono (SIL Open Font License), servidas localmente.

## Testes feitos (18/12/2026, Chromium/Playwright)
- Fluxo completo em 360, 430 e 480 px (com a tela do mascote): nenhuma tela rola e não há rolagem horizontal; console sem erros.
- As 4 modalidades com simulação determinística (`__mtg.step(s)`): pontos, vidas, combo e fim por tempo.
- Toque rápido com cliques reais no canvas.
- Fim das vidas → compra simulada → +1 vida.
- Trava: com 115 s usados, a partida termina em 5 s, mostra "Fim do teste" e, ao reabrir, a ficha fica sem o botão Jogar.
- Link do WhatsApp com a mensagem preenchida (inclui o mascote).
- Mascote desenhado e falando nas 4 modalidades, sem erro no console.
- **Não foi testado em celular físico** nem dentro do navegador do Instagram.

Ganchos de teste: `__mtg.step(s)`, `__mtg.state()`, `__mtg.press()`, `__mtg.hold('l'|'r'|'j', bool)`, `__mtg.items()`, `__mtg.setDemoUsed(s)`.

## Publicar
Precisa de um endereço público para ir na bio (ex.: `tuzihd.com.br/monte-seu-jogo/` ou uma página no GitHub Pages). Basta copiar a pasta inteira.
