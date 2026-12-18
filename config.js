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
    gain:   ['Isso!', 'Pegou!', 'Boa!', 'Mais um pra {nome}!'],
    combo:  ['Que combo!', 'Tá voando!', 'Ninguém segura!'],
    rare:   ['Achou o especial da {nome}!', 'Esse vale muito!'],
    hurt:   ['Opa!', 'Quase!', 'Calma, tem mais!'],
    buy:    ['Comprou? Ganhou vida!', 'Uma compra = uma vida!'],
    end:    ['Volta amanhã pra bater esse recorde!', 'Te espero na {nome}!'],
    goal: {
      fidelizar:  'Completa o cartão e troca no balcão da {nome}!',
      desconto:   'Mais pontos, mais desconto na {nome}!',
      premium:    'Cliente Ouro da {nome} ganha {vantagem}!',
      destaque:   'O top 3 da {nome} leva prêmio!',
      lancamento: 'Já viu a novidade da {nome}? Pega o foguete!'
    }
  },

  businesses: [
    { id: 'varejo',      name: 'Varejo e loja',          icon: 'shopping-bag', ex: 'Roupa, presentes, conveniência',
      items: ['shirt', 'shopping-bag', 'tag', 'watch', 'glasses', 'gift'], prize: 'um brinde da loja', perk: 'frete grátis e pré-venda' },
    { id: 'alimentacao', name: 'Padaria e alimentação',  icon: 'croissant',    ex: 'Padaria, café, doceria, açaí',
      items: ['croissant', 'coffee', 'cookie', 'cake-slice', 'sandwich', 'ice-cream-cone'], prize: 'um café da casa', perk: 'fornada reservada' },
    { id: 'restaurante', name: 'Restaurante e lanchonete', icon: 'utensils-crossed', ex: 'Restaurante, pizzaria, lanchonete',
      items: ['pizza', 'soup', 'salad', 'sandwich', 'ice-cream-cone', 'fish'], prize: 'uma sobremesa', perk: 'mesa reservada' },
    { id: 'servicos',    name: 'Serviços',               icon: 'scissors',     ex: 'Salão, barbearia, oficina, lava-jato',
      items: ['scissors', 'wrench', 'sparkles', 'car', 'spray-can', 'star'], prize: 'um serviço de cortesia', perk: 'horário preferencial' },
    { id: 'pet',         name: 'Pet shop',               icon: 'paw-print',    ex: 'Pet shop, banho e tosa, agropet',
      items: ['bone', 'paw-print', 'fish', 'heart', 'gift', 'sparkles'], prize: 'um petisco pro pet', perk: 'banho com hora marcada' },
    { id: 'beleza',      name: 'Beleza e cuidado',       icon: 'droplet',      ex: 'Cosméticos, perfumaria, farmácia*',
      items: ['droplet', 'sparkles', 'spray-can', 'heart', 'gift', 'star'], prize: 'um item de cuidado', perk: 'kit de amostras' }
  ],
  businessNote: '* Em farmácia, o produto do jogo não pode ser medicamento.',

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
    { id: 'chuva',   name: 'Chuva de produtos', icon: 'gift',        how: 'Segure ◀ ou ▶ e pegue o que cai. Desvie do X.', ref: 'Do jeito do Happy Hour, o mais fácil do cardápio.' },
    { id: 'corrida', name: 'Corrida',           icon: 'footprints',  how: 'Toque em PULAR para passar das caixas e pegar os produtos.', ref: 'Do jeito do Fuga do Poser.' },
    { id: 'toque',   name: 'Toque rápido',      icon: 'target',      how: 'Toque nos produtos que aparecem. Não toque no X.', ref: 'Reflexo puro, entende em 5 segundos.' },
    { id: 'empilha', name: 'Empilha',           icon: 'layers',      how: 'Toque em SOLTAR na hora certa e suba a torre.', ref: 'Montaggio quer dizer "montagem".' }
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
