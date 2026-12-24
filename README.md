# Monte o seu jogo · Montaggio

Página para o link da bio do Instagram. A pessoa monta o jogo do próprio negócio em 6 escolhas e joga uma demonstração de 2 minutos. No fim aparece um CTA grande para o WhatsApp da Montaggio, com a mensagem já preenchida com as escolhas e a pontuação.

Inspirado no "Monte o Seu Grande Dia" da Domi (telas com barra de progresso, uma escolha por tela, sem rolagem), no design system da Montaggio (papel, tinta, laranja, lime e cobalto; Bricolage Grotesque e DM Mono; moeda "+1 vida"; faixa "compra ✺ joga ✺ consome ✺ volta").

## Fluxo
1. Abertura: "Em 2 minutos você vai entender a magia da Montaggio." Botão "Montar meu jogo". Sem a lista de etapas (tirada em 24/12/2026).
2. Negócio: Varejo e lojas, Restaurantes e hotéis, Bares e lanchonetes (sem bebida alcoólica), Serviços, Hospitais, Cuidado e beleza, Entretenimento e SaaS e loja online. Os produtos, o fundo e a fachada do jogo mudam conforme a escolha.
3. Nome do negócio (2 a 20 caracteres). Aparece no placar, no toldo e no jogo.
4. Mascote: "Escolha o mascote que mais combina com o seu negócio". 10 propostas geradas no Higgsfield (Gatinho, Chefe, Raposa, Atendente, Sacolinha, Robô, Ursinho, Pixel, Herói, Formas), com a cor do mascote à parte.
5. Cores da marca: principal e secundária (abas), 10 cores em cada, mais "Escolher outra cor": quadrado de saturação/brilho e barra com o espectro completo, só arrastando (não há campo para digitar código de cor). Vem depois do mascote. A secundária aparece no toldo, na barra de tempo, nos blocos do Empilha, nas fachadas e no confete.
6. Modalidade: 4 cartões com ilustração do Higgsfield mostrando a mecânica (cesta pegando o que cai, personagem pulando a caixa, tabuleiro com o dedo tocando, blocos empilhando).
7. Objetivo: "Esse advergame pode te servir de várias formas. Qual delas mais te atrai?"
8. Ficha do jogo + Jogar + CTA de WhatsApp.

Partida: 40 s, 3 vidas. Quando acabam as vidas aparece "Simular uma compra (+1 vida)", que mostra o "uma compra = uma vida".

## Textos
As telas só têm título, opções e botões. Os textos menores de explicação (subtítulos, descrição das opções, caixas "Como funciona na Montaggio", avisos de tempo) foram tirados em 18/12/2026.

## Cara do negócio dentro do jogo
- Fundo doodle (estilo papel de parede de conversa) com objetos do tipo de negócio, na cor da marca, gerado no Higgsfield (`arte-data.js`, chaves `d_*`). Opacidade e tamanho em `doodleAlpha` e `doodleTile`.
- Toldo listrado na cor da marca com a placa do nome e o ícone do negócio.
- Chão/balcão com os objetos do negócio; na Corrida, fachadas passando ao fundo.
- Confete nas cores da marca e do mascote em produto especial, combo de 10 e "PERFEITO"; a tela treme de leve ao perder vida.
- No fim da partida o mascote diz `mascotLines.endSell` ("Tá jogando até agora? Bom sinal...").

## Movimento (inércia, inclinação e deformação)
- Chuva de produtos: o mascote acelera, desliza ao soltar o botão, inclina na direção do movimento e amassa/estica por um instante ao arrancar, virar, frear ou bater na borda.
- Corrida: estica no pulo, inclina pra trás subindo e pra frente caindo, amassa ao aterrissar.
- Toque rápido: o mascote inclina na direção do toque e quica a cada acerto.
- Empilha: o bloco freia nas pontas e amassa ao virar; o bloco que cai amassa e a torre balança conforme o desalinhamento.
- Em todos: amassa ao pegar produto e balança ao perder vida. Ajustes em `physics` no `config.js` (`wobble: 0` desliga a deformação).

## Falas durante o jogo
- Uns 3 s depois do início o mascote diz "Enquanto você joga, eu te conto as ofertas da {nome}!" e depois alterna ofertas (`tell`), propaganda (`ad`) e a frase do objetivo, a cada 5,5–7,5 s.

## Som
- Efeitos curtos sintetizados com WebAudio (sem arquivos, sem música de fundo): toque em botão, escolha, troca de etapa, digitação, cor, mascote, início, acerto (sobe o tom no combo), especial, erro, pulo, bloco, perfeito, compra simulada, fim e trava.
- Botão de alto-falante no canto superior direito liga e desliga (fica salvo). Volume em `soundVolume`.

## Mascote no jogo
- Aparece em todas as modalidades segurando o último produto pego e dá um pulinho a cada acerto.
- Fala em balões: frase de abertura, propaganda do negócio a cada 6–8 s (usando o nome, o prêmio e a vantagem do tipo de negócio), frase do objetivo, comentários de acerto, combo, produto especial, erro e compra simulada.
- Também aparece na tela de escolha, na ficha, no início da partida, no fim das vidas, no resultado e na tela de fim do teste.
- As falas ficam em `mascotLines` no `config.js`. A mensagem do WhatsApp inclui o mascote e a cor.

## Proteção dos campos de texto
- O único campo de texto é o nome do negócio. Ele só aceita letras (com acento), números, espaço e `. , & ' ! -`; qualquer outro caractere (como `< > { } / = ;`) é tirado na hora, ao digitar, colar ou arrastar. Máximo de 20 caracteres.
- Tudo o que vai para a tela passa por escape de HTML ou `textContent`; o canvas desenha texto puro; o link do WhatsApp usa `encodeURIComponent`.
- O que vem do `localStorage` também é conferido ao abrir (nome limpo, cores só no formato #RRGGBB).
- A CSP do `index.html` bloqueia script inline e de outros sites.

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
- `arte-data.js`: ilustrações das modalidades e fundos doodle (WebP embutido, gerados no Higgsfield).
- `mascotes-data.js`: os mesmos 10 WebP embutidos, para a troca de cor funcionar também abrindo o arquivo direto do computador.
- `assets/mascotes/`: os 10 mascotes (WebP com fundo transparente, 360 px de altura).

## Como os mascotes foram feitos
- Higgsfield, modelo `gpt_image_2_5`, 1:1. Cada mascote tem um estilo próprio; o que se repete em todos é a pose (de pé, de frente, mãos juntas na frente da barriga, onde o jogo coloca o produto), o fundo cinza liso e a regra de cor.
- A parte principal (pelo, roupa, avental, capa) foi gerada em **magenta puro (#FF00FF)**. O `mascotes.js` troca o magenta pela cor escolhida e mantém a sombra, então qualquer cor funciona sem gerar outra imagem.
- O fundo cinza foi removido por script (preenchimento a partir das bordas), recortado e convertido para WebP.
- Para trocar um mascote: gere no mesmo estilo com o corpo em magenta, tire o fundo e salve como `assets/mascotes/<id>.webp`.
- `icons.js`: ícones Lucide (licença ISC), só os usados.
- `assets/fonts/`: Bricolage Grotesque e DM Mono (SIL Open Font License), servidas localmente.

## Testes feitos (19/12/2026, Chromium/Playwright)
- Segunda rodada: duas cores, física nas 4 modalidades (valores de inclinação e deformação conferidos quadro a quadro) e falas novas em 360, 430 e 480 px, sem rolagem e sem erro no console.
- Fluxo novo (mascote antes da cor, setor Hospitais) em 360, 430 e 480 px: nada rola, sem rolagem horizontal, console sem erros; as 4 modalidades com fundo, toldo, chão e confete; botão de som liga/desliga sem erro; abrindo pelo arquivo (file://) a troca de cor segue funcionando.
- O som não foi ouvido (navegador sem áudio no teste) e nada foi testado em celular físico.

## Testes anteriores (18/12/2026)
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
