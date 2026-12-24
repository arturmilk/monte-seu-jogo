/* =====================================================================
   Montaggio · "Monte o seu jogo" — tudo o que é ajustável fica aqui.
   Este arquivo é público: não coloque senha nem token.
   ===================================================================== */
window.MTG_CONFIG = {
  // WhatsApp comercial da Montaggio (só números, com 55 + DDD)
  whatsapp: '556993630689',
  whatsappMessage: 'Oi, Montaggio! Montei um jogo de teste no site:\n• Negócio: {empresa} ({negocio})\n• Cor: {cor}\n• Mascote: {mascote}\n• Modalidade: {modalidade}\n• Objetivo: {objetivo}\n• Fiz {pontos} pontos.\nQuero o jogo de verdade pro meu negócio.',
  siteUrl: 'https://tuzihd.com.br/',
  cardapioUrl: 'https://cardapio.tuzihd.com.br/',

  // Teste: o jogo funciona por 2 minutos de partida (só conta com a partida rodando).
  demoSeconds: 120,
  storageKey: 'mtg_monte_v1',      // prefixo próprio no localStorage
  allowResetParam: true,           // ?reset=1 zera o teste (útil para demonstrar ao vivo)

  // Partida
  matchSeconds: 40,
  startLives: 3,
  buyLivesPerMatch: 2,             // quantas "compras simuladas" (+1 vida) cabem numa partida
  missesPerLife: 3,                // Chuva de produtos: a cada 3 produtos perdidos, perde 1 vida

  nameMax: 20,

  /* Mascote: os 10 desenhos ficam em mascotes.js. Aqui ficam as falas.
     {nome} = nome do negócio · {mascote} = nome do mascote · {premio} e {vantagem} vêm do negócio escolhido. */
  mascotDefault: 'gato',
  mascotLines: {
    hello:  ['Oi! Eu sou {mascote}, mascote da {nome}.', 'Prazer! Sou o mascote da {nome}.'],
    start:  ['Bora! Pega tudo pra {nome}!', 'Valendo! Mostra quem manda na {nome}!'],
    ad:     ['Na {nome} cada compra vale uma vida!', 'Passa na {nome} hoje!', 'Bateu a meta? {premio} na {nome}!', 'Cliente da {nome} tem {vantagem}!', 'Mostra pra quem tá do lado!', 'Tem QR da {nome} no balcão!'],
    // O mascote conta as ofertas enquanto o jogador joga (a 1ª sai uns 3 s depois do início)
    tellIntro: ['Enquanto você joga, eu te conto as ofertas da {nome}!', 'Joga aí que eu vou te contando as novidades da {nome}!'],
    tell:   ['Sabia que cliente da {nome} tem {vantagem}?', 'Oferta da {nome}: jogou bem, leva {premio}!', 'Psiu… na {nome} tem {vantagem}.', 'Continua jogando que eu continuo contando!', 'Fica de olho: a {nome} sempre tem novidade.', 'Cada compra na {nome} vale uma vida aqui!'],
    gain:   ['Isso!', 'Pegou!', 'Boa!', 'Mais um pra {nome}!'],
    combo:  ['Que combo!', 'Tá voando!', 'Ninguém segura!'],
    rare:   ['Achou o especial da {nome}!', 'Esse vale muito!'],
    hurt:   ['Opa!', 'Quase!', 'Calma, tem mais!'],
    buy:    ['Comprou? Ganhou vida!', 'Uma compra = uma vida!'],
    end:    ['Volta amanhã pra bater esse recorde!', 'Te espero na {nome}!'],
    // Fala do mascote na tela de fim de partida
    endSell: 'Tá jogando até agora? Bom sinal. Mas imagina um jogo feito perfeitamente pra você? Marca uma conversa!',
    goal: {
      fidelizar:  'Completa o cartão e troca no balcão da {nome}!',
      desconto:   'Mais pontos, mais desconto na {nome}!',
      premium:    'Cliente Ouro da {nome} ganha {vantagem}!',
      destaque:   'O top 3 da {nome} leva prêmio!',
      lancamento: 'Já viu a novidade da {nome}? Pega o foguete!'
    }
  },

  // Som: efeitos curtos sintetizados (sem música). O botão de alto-falante liga e desliga.
  soundVolume: 0.5,
  // Fundo doodle do jogo: tamanho do ladrilho (px) e opacidade
  doodleTile: 300,
  doodleAlpha: 0.16,

  // Movimento de desenho animado (inércia, inclinação e deformação). wobble 0 desliga a deformação.
  physics: { maxSpeed: 340, accel: 1700, brake: 2600, friction: 1100, tiltMax: 0.16, runLean: 0.07, wobble: 1,
             tiltSpring: 170, tiltDamp: 11, squashSpring: 260, squashDamp: 10 },

  businesses: [
    { id: 'varejo',      name: 'Varejo e lojas',         icon: 'shopping-bag',  ex: 'Roupa, presentes, conveniência',
      items: ['shirt', 'shopping-bag', 'tag', 'watch', 'glasses', 'gift'], prize: 'um brinde da loja', perk: 'frete grátis e pré-venda',
      scene: { sign: 'store', props: ['shopping-bag', 'tag', 'gift'] } },
    { id: 'restaurante', name: 'Restaurantes e hotéis',  icon: 'concierge-bell', ex: 'Restaurante, pousada, hotel',
      items: ['soup', 'salad', 'pizza', 'key-round', 'bed-double', 'cake-slice'], prize: 'uma sobremesa da casa', perk: 'mesa ou quarto reservado',
      scene: { sign: 'hotel', props: ['chef-hat', 'concierge-bell', 'utensils-crossed'] } },
    { id: 'bares',       name: 'Bares e lanchonetes',    icon: 'hamburger',     ex: 'Lanchonete, hamburgueria, café, açaí',
      items: ['hamburger', 'cup-soda', 'sandwich', 'popcorn', 'donut', 'ice-cream-cone'], prize: 'um refri ou suco da casa', perk: 'combo com prioridade',
      scene: { sign: 'store', props: ['cup-soda', 'hamburger', 'coffee'] } },
    { id: 'servicos',    name: 'Serviços',               icon: 'wrench',        ex: 'Oficina, lava-jato, assistência, consultoria',
      items: ['wrench', 'hammer', 'laptop', 'car', 'briefcase', 'star'], prize: 'um serviço de cortesia', perk: 'horário preferencial',
      scene: { sign: 'store', props: ['wrench', 'hammer', 'briefcase'] } },
    { id: 'hospitais',   name: 'Hospitais',              icon: 'hospital',      ex: 'Hospital, clínica, laboratório*',
      items: ['heart-pulse', 'stethoscope', 'thermometer', 'bandage', 'apple', 'heart'], prize: 'um brinde de saúde', perk: 'agendamento facilitado',
      scene: { sign: 'hospital', props: ['stethoscope', 'heart-pulse', 'cross'] } },
    { id: 'beleza',      name: 'Cuidado e beleza',       icon: 'sparkles',      ex: 'Salão, barbearia, estética, perfumaria',
      items: ['scissors', 'droplet', 'spray-can', 'brush', 'flower-2', 'sparkles'], prize: 'um item de cuidado', perk: 'horário preferencial',
      scene: { sign: 'store', props: ['scissors', 'flower-2', 'brush'] } },
    { id: 'entretenimento', name: 'Entretenimento',   icon: 'ticket',        ex: 'Cinema, eventos, parque, games',
      items: ['ticket', 'popcorn', 'clapperboard', 'music', 'gamepad-2', 'party-popper'], prize: 'um ingresso de cortesia', perk: 'entrada antecipada',
      scene: { sign: 'store', props: ['ticket', 'mic-vocal', 'drama'] } },
    { id: 'saas',        name: 'SaaS e loja online',     icon: 'monitor-smartphone', ex: 'Software, app, e-commerce',
      items: ['laptop', 'smartphone', 'cloud', 'shopping-cart', 'package', 'mouse-pointer-click'], prize: 'um mês grátis ou frete grátis', perk: 'acesso antecipado às novidades',
      scene: { sign: 'store', props: ['laptop', 'cloud', 'truck'] } }
  ],
  businessNote: '* Saúde: o jogo não mostra medicamento nem promete tratamento. Conferir as regras de publicidade médica com o jurídico antes de usar com cliente real.',

  // Paleta: as 4 primeiras são da Montaggio; as outras cobrem marcas comuns.
  colors: [
    { name: 'Laranja',  hex: '#FF4B1F' },
    { name: 'Cobalto',  hex: '#2A3CFF' },
    { name: 'Lime',     hex: '#D4FF3A' },
    { name: 'Rosa',     hex: '#FF5FA2' },
    { name: 'Vermelho', hex: '#E0202B' },
    { name: 'Verde',    hex: '#12A150' },
    { name: 'Roxo',     hex: '#7B3FE4' },
    { name: 'Petróleo', hex: '#0F7C8C' },
    { name: 'Amarelo',  hex: '#FFC21A' },
    { name: 'Marrom',   hex: '#8B5A2B' }
  ],

  modes: [
    { id: 'chuva',   name: 'Chuva de produtos', icon: 'gift',        sub: 'Pegue o que cai do céu', how: 'Segure ◀ ou ▶ e pegue o que cai. Desvie do X.', ref: 'Do jeito do Happy Hour, o mais fácil do cardápio.' },
    { id: 'corrida', name: 'Corrida',           icon: 'footprints',  sub: 'Pule os obstáculos', how: 'Toque em PULAR para passar das caixas e pegar os produtos.', ref: 'Do jeito do Fuga do Poser.' },
    { id: 'toque',   name: 'Toque rápido',      icon: 'target',      sub: 'Toque rápido no que aparece', how: 'Toque nos produtos que aparecem. Não toque no X.', ref: 'Reflexo puro, entende em 5 segundos.' },
    { id: 'empilha', name: 'Empilha',           icon: 'layers',      sub: 'Empilhe na hora certa', how: 'Toque em SOLTAR na hora certa e suba a torre.', ref: 'Montaggio quer dizer "montagem".' }
  ],

  goals: [
    { id: 'fidelizar',  name: 'Fidelizar clientes',  icon: 'hand-heart',    sub: 'Cada partida vale carimbo. O cliente volta pra completar o cartão.' },
    { id: 'desconto',   name: 'Criar desconto',      icon: 'badge-percent', sub: 'Os pontos viram um cupom para usar no balcão.' },
    { id: 'premium',    name: 'Experiência premium', icon: 'gem',           sub: 'Produto dourado raro e níveis Bronze, Prata e Ouro.' },
    { id: 'destaque',   name: 'Destaque e inovação', icon: 'trophy',        sub: 'Ranking entre os clientes. O top 3 leva prêmio.' },
    { id: 'lancamento', name: 'Lançar um produto',   icon: 'rocket',        sub: 'O produto novo aparece no jogo e vale o triplo.' }
  ],

  // Regras dos objetivos (valores de EXEMPLO, a demonstração não dá prêmio real)
  stampEvery: 60,              // fidelizar: 1 carimbo a cada 60 pontos
  stampCard: 10,               // cartão completo
  couponTiers: [ { min: 0, pct: 0 }, { min: 150, pct: 5 }, { min: 350, pct: 10 }, { min: 600, pct: 15 } ],
  premiumTiers: [ { min: 0, name: 'Bronze' }, { min: 250, name: 'Prata' }, { min: 550, name: 'Ouro' } ],
  rivals: [ ['BIA', 620], ['JOTA', 480], ['LU', 350], ['DUDA', 220], ['ZÉ', 120] ],
  rareChance: { premium: 0.07, lancamento: 0.12 }
};
