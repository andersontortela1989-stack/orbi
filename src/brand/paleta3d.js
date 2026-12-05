/**
 * PALETA 3D — ponte JS dos tokens "Mundo Adesivo" (colors.css) pro three.js.
 *
 * colors.css é CSS e só alcança o 2D (HUD, painéis, caderninho) — o <Canvas>
 * não lê var(--orbi-*). Este arquivo espelha os MESMOS valores e é, a partir
 * da fatia "Dia Adesivo", A FONTE ÚNICA DE COR do mundo 3D: nenhum hex de
 * cor de mundo hardcoded em componente 3D. (Posições continuam em
 * city/bairros.js — fonte única de ONDE; aqui é a fonte única de QUAL COR.)
 *
 * Mexeu na marca? Atualizar colors.css E aqui, com valores idênticos.
 */

/** Tintas cruas — espelho 1:1 de colors.css. */
export const TINTAS = {
  ink:       '#1C2746', // contorno, texto, sombra sólida
  inkSoft:   '#46557E',
  inkFaint:  '#8C96B4',

  sun:       '#FFC53D', // o astro da marca — destaque/celebração
  sunDeep:   '#E5A91F',
  sunSoft:   '#FFE0A0',

  grass:     '#5BBE6E',
  grassDeep: '#3F9E52',
  grassSoft: '#BDE8C5',

  coral:     '#F0623E',
  coralDeep: '#D14828',
  coralSoft: '#FBC4B5',

  blue:      '#58B6E8',
  blueDeep:  '#3997CC',
  blueSoft:  '#BEE5F8',

  violet:     '#7657D6',
  violetDeep: '#45318F',
  violetSoft: '#CDBEF5',
  magenta:    '#C567D7',
  glow:       '#FFD978',
  water:      '#55C9ED',
  road:       '#545D91',
  roadDeep:   '#2B345F',

  sky:       '#DDF1FA', // superfície principal (céu claro)
  skyDeep:   '#A7DCF0',
  skyHi:     '#F0FAFE',
  paper:     '#FBF7EF',
  white:     '#FFFFFF',
  line:      '#C2DEEC',
};

/** Aliases semânticos do MUNDO — use estes nos componentes 3D. */
export const PALETA3D = {
  // céu e distância (o fog "engole" o horizonte na cor do céu profundo,
  // sem parede preta)
  ceu:       TINTAS.sky,
  neblina:   TINTAS.skyDeep,

  // chão-base = as RUAS (o negativo entre os chãos coloridos dos bairros):
  // asfalto claro azulado, legível como "rua" contra os bairros
  asfalto:   TINTAS.roadDeep,
  terreno:   '#554D7E',
  terrenoCalmo: '#686485',

  // grade de referência de velocidade (fica até as faixas da Fatia C):
  // presente, não gritante
  gradeLinha: TINTAS.violetSoft,
  gradeSecao: TINTAS.inkSoft,

  // lote/calçada sob cada prédio — "recheio de adesivo" branco
  calcada:   '#E7E1F4',

  // chãos dos bairros — família -soft da marca + paper: distintos entre si,
  // calmos, e mantêm o papel da Fatia 7 (a cor do chão avisa o bairro)
  chaoCentro:   '#B9B4C8',
  chaoMercado:  '#C8AF72',
  chaoPorto:    '#83B9CE',
  chaoParque:   '#80B58B',
  chaoEstadio:  '#C89891',
  chaoShopping: '#B4A9D6',
  chaoSitio:    '#A3C68C',
  chaoBombeiros: '#D3A69E',
  chaoTrem:      '#B8AE9E',
  chaoMuseu:     '#C4B5CE',
  chaoAeroporto: '#9CC0D4',

  // sticker dos prédios (Fatia B): contorno navy + placa branca de letreiro
  // com texto navy — TODO letreiro tem a mesma cara (previsibilidade TEA)
  contorno: TINTAS.ink,
  placa:    TINTAS.white,
  letreiro: TINTAS.ink,

  // UMA COR POR PRÉDIO (requisito da Fatia B): a cor é identidade
  // pedagógica do lugar — os chips do Caderninho herdam daqui via
  // bairros.js. Pares da mesma família nunca no mesmo bairro (exceção
  // consciente: PARQUE×ZOO, separados por valor claro/escuro).
  // Guard-rail: "vermelho banido" = sinal de feedback/erro, nunca cor de
  // mundo — FAROL coral-deep é cor de mundo, ok (o carro sempre foi
  // avermelhado).
  predios: {
    PIZZA:    TINTAS.coral,     // comida quente
    HOSPITAL: TINTAS.white,     // hospital clássico (contorno segura)
    ESCOLA:   TINTAS.sun,       // escola = sol/aprender
    MERCADO:  TINTAS.sunDeep,   // caramelo de feira
    PADARIA:  TINTAS.coralSoft, // pão/salmão claro
    PORTO:    TINTAS.blueDeep,  // água funda
    FAROL:    TINTAS.coralDeep, // farol vermelho clássico
    PARQUE:   TINTAS.grass,     // natureza
    ZOO:      TINTAS.grassDeep, // mata
    VET:      TINTAS.blue,      // clínica céu
    POSTO:    TINTAS.sunSoft,   // energia
    GARAGEM:  TINTAS.blueSoft,  // oficina calma (serviço, como o POSTO)
    'ESTÁDIO': TINTAS.skyDeep,  // arena céu (Frente 6 — única tinta inédita)
    SHOPPING: TINTAS.violet,    // passeio/lojas (expansão Shopping Fatia 1)
    'SÍTIO':   TINTAS.grassSoft, // campo/pasto (expansão Sítio Fatia 1)
    BOMBEIROS: TINTAS.coralDeep, // quartel vermelho clássico (Fase 2)
    TREM:      TINTAS.sunDeep,   // estação retrô âmbar/madeira (Fase 2)
    MUSEU:     TINTAS.paper,     // fachada clássica pedra/creme (Fase 2)
    AEROPORTO: TINTAS.skyDeep,   // terminal azul céu/vidro (Fase 2)
  },

  // carro — avatar do Heitor: evolução pro coral oficial, não troca
  carro: {
    corpo:  TINTAS.coral,
    cabine: TINTAS.ink,
    farol:  TINTAS.sunSoft,
    roda:   TINTAS.ink,
  },

  // moeda coletável (frente "Moedas na rua") — âmbar do Sol da marca:
  // micro-celebração espalhada pelo asfalto, mesma família do destaque 2D
  moeda: TINTAS.sun,

  // pães da PADARIA (A2.1) — casca de pão, NUNCA a família do âmbar da
  // moeda (sun/sunDeep/sunSoft): pão na vitrine não pode parecer coletável.
  // Tons de mundo próprios, fora de colors.css (como calcada e terreno).
  pao: {
    lateral: '#C98A4B', // caramelo
    casca:   '#9A5B2C', // casca tostada
  },

  // bichos do mundo (frente "Bichos no mundo") — fauna sticker; todo
  // slug existe no banco ANIMAIS dos quizzes (ponte mundo↔conteúdo).
  // Crista coral é cor de MUNDO, ok — o guard-rail "vermelho banido"
  // vale pra feedback/erro, nunca pra mundo (precedente FAROL coral-deep,
  // gravado na Fatia B).
  // (Iteração do gate da frente: cachorro saiu do caramelo — colidia com
  // a COR DA MOEDA no asfalto — e virou branco-malhado navy; o gato herdou
  // o laranja, realinhando com o emoji 🐱 do quiz/caderninho. inkSoft foi
  // banido de pelagem: lia como sombra no chão.)
  bicho: {
    pelagem:  TINTAS.white,   // pato, vaca, galinha, cachorro (malhado)
    laranja:  TINTAS.sunDeep, // gato (laranja do emoji)
    bico:     TINTAS.sunDeep, // pato, galinha
    mancha:   TINTAS.ink,     // manchas vaca/cachorro (no TOPO — câmera alta)
    crista:   TINTAS.coral,   // galinha
  },

  // Sítio (expansão Sítio Fatia 1) — cores de campo/madeira/água próprias,
  // fora do âmbar da moeda (sun) para não parecer coletável.
  sitio: {
    pasto:        '#84B974',
    trilha:       '#D8C59A',
    cerca:        '#A6754B',
    madeira:      '#795132',
    margem:       '#D6C296',
    rio:          TINTAS.water,
    rioFundo:     TINTAS.blueDeep,
    cavaloMarrom: '#8E5A38',
    cavaloCreme:  '#E7D6B7',
    cavaloCanela: '#A86B43',
    crina:        TINTAS.ink,
    peixe:        TINTAS.coral,
  },

  // Parque (Fatia 1 — Summer Afternoon): tons quentes de tarde ensolarada
  // sem competir com moeda (sun) nem carro (coral).
  parque: {
    bordaGramado: TINTAS.grassDeep,
    gramado:      TINTAS.grass,
    trilha:       TINTAS.paper,
    pedraBase:    TINTAS.paper,
    pedraBorda:   TINTAS.sunSoft,
    madeira:      '#B87A4B',
    madeiraEscura:'#7C4D2B',
    sombra:       TINTAS.ink,
  },

  // props do cenário (Fatia C — decoração pura, ver Cenario.jsx)
  tronco:     TINTAS.inkSoft,
  copa:       TINTAS.grass,
  copaEscura: TINTAS.grassDeep,
  poste:      TINTAS.white,
  luminaria:  TINTAS.sun,
  janela:     TINTAS.glow,
  agua:       TINTAS.water,
  rua:        TINTAS.road,
  ruaBorda:   TINTAS.roadDeep,
  linhaRua:   TINTAS.glow,
  faixa:      TINTAS.white,

  // DECORAÇÃO EXTRA (componente isolado DecoracaoExtra.jsx) — "cidade viva":
  // detalhe urbano TERRESTRE nas bordas. Tudo derivado de TINTAS; NÃO toca
  // predios/bicho/carro/moeda. Cores -soft/frias: nunca o âmbar-da-moeda
  // (sun cheio) nem o coral-do-carro (coral cheio).
  // (Os toques espaciais — planetas/foguete/antenas — foram CORTADOS no gate:
  // a câmera ortográfica não os favorecia. Identidade espacial = tela inicial.)
  deco: {
    arbusto:       TINTAS.grass,      // moita (alterna com a escura)
    arbustoEsc:    TINTAS.grassDeep,
    floreira:      TINTAS.blueSoft,   // caixa da floreira
    floreiraTopo:  TINTAS.grass,      // verdinho em cima
    banco:         TINTAS.inkSoft,
    engradado:     TINTAS.paper,      // caixa de doca (madeira clara, NÃO âmbar)
  },
};

/**
 * SOMBRA SÓLIDA (Fatia C) — o gesto --solid do 2D aplicado ao mundo 3D.
 *
 * CONSTANTE ÚNICA: toda sombra do mundo (prédios, árvores, postes, blob do
 * carro) usa este offset — uma direção só, como os cards do 2D sobreposto.
 *
 * Direção CONFERIDA contra a câmera (não assumida): a câmera fica em
 * alvo + (0, 44, 24) olhando o alvo, com up (0,1,0). Pelo lookAt:
 * eixo-X da câmera (direita da tela) = +x do mundo; eixo-Y da câmera
 * (cima da tela) ≈ (0, 0.48, -0.88), ou seja, "baixo na tela" ≈ +z do
 * mundo. Logo offset (+dx, +dz) = BAIXO-DIREITA NA TELA. Se a câmera
 * mudar de quadrante um dia, recalcular aqui.
 */
export const SOMBRA_SOLIDA = {
  dx: 0.6,
  dz: 0.6,
  opacidade: 0.16,
  cor: TINTAS.ink,
};