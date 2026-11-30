import { PALETA3D } from '../brand/paleta3d.js';

/**
 * CIDADE 2.0 — layout espaçado com respiro entre bairros e lotes.
 */
export const BAIRROS = [
  {
    slug: 'CENTRO',
    corChao: PALETA3D.chaoCentro,
    chao: { centro: [0, 30], tamanho: [88, 76] },
    predios: [
      {
        slug: 'PIZZA',
        pos: [-18, 20],
        size: [12, 6, 12],
        cor: PALETA3D.predios.PIZZA,
        pedido: 'Que cheiro bom! O que é pizza? Me leva lá?',
        chegada: 'Uau! Então isso é pizza! Comida redonda e gostosa!',
      },
      {
        slug: 'HOSPITAL',
        pos: [24, 20],
        size: [14, 10, 14],
        cor: PALETA3D.predios.HOSPITAL,
        pedido: 'Onde a gente vai quando alguém precisa cuidar da saúde?',
        chegada: 'Aqui é o hospital! Médicos e enfermeiros cuidam das pessoas!',
      },
      {
        slug: 'ESCOLA',
        pos: [0, 52],
        size: [16, 7, 12],
        cor: PALETA3D.predios.ESCOLA,
        pedido: 'Onde a gente aprende coisas novas todo dia? Me mostra?',
        chegada: 'Chegamos na escola! Aqui tem aulas, brincadeiras e amigos!',
      },
    ],
  },
  {
    slug: 'MERCADO',
    corChao: PALETA3D.chaoMercado,
    chao: { centro: [86, 36], tamanho: [52, 68] },
    predios: [
      {
        slug: 'MERCADO',
        pos: [80, 22],
        size: [14, 8, 14],
        cor: PALETA3D.predios.MERCADO,
        pedido: 'Onde compramos frutas e comidas fresquinhas?',
        chegada: 'Este é o mercado! Tem frutas, verduras e um monte de cores!',
      },
      {
        slug: 'PADARIA',
        pos: [90, 50],
        size: [12, 6, 12],
        cor: PALETA3D.predios.PADARIA,
        pedido: 'Hum, cheirinho de pão quentinho! Onde é a padaria?',
        chegada: 'A padaria! Aqui saem pães quentinhos logo cedo!',
      },
    ],
  },
  {
    slug: 'PORTO',
    corChao: PALETA3D.chaoPorto,
    chao: { centro: [-92, 36], tamanho: [52, 68] },
    predios: [
      {
        slug: 'PORTO',
        pos: [-88, 22],
        size: [16, 7, 14],
        cor: PALETA3D.predios.PORTO,
        pedido: 'Onde os barcos grandes encostam? Me leva no porto?',
        chegada: 'Olha o porto! Os navios trazem caixas e cargas pelo mar!',
      },
      {
        slug: 'FAROL',
        pos: [-96, 52],
        size: [8, 14, 8],
        cor: PALETA3D.predios.FAROL,
        pedido: 'Qual torre alta manda luz pros barcos à noite?',
        chegada: 'O farol! A luz dele ajuda os barcos a navegarem em segurança!',
      },
    ],
  },
  {
    slug: 'PARQUE',
    corChao: PALETA3D.chaoParque,
    chao: { centro: [0, 108], tamanho: [72, 48] },
    predios: [
      {
        slug: 'PARQUE',
        pos: [-18, 106],
        size: [12, 5, 12],
        cor: PALETA3D.predios.PARQUE,
        pedido: 'O que é parque? Me leva lá?',
        chegada: 'Uau! Então isso é um parque! Aqui brinca no meio das árvores!',
      },
      {
        slug: 'ZOO',
        pos: [18, 112],
        size: [12, 6, 12],
        cor: PALETA3D.predios.ZOO,
        pedido: 'O que é zoológico? Me mostra?',
        chegada: 'Uau! Então isso é um zoológico! Aqui moram os bichos!',
      },
      {
        slug: 'VET',
        pos: [28, 88],
        size: [12, 7, 12],
        cor: PALETA3D.predios.VET,
        soCiencias: true,
        fato: 'Uau! Então o veterinário é o médico dos animais!',
      },
    ],
  },
  {
    slug: 'ESTÁDIO',
    corChao: PALETA3D.chaoEstadio,
    chao: { centro: [-10, -42], tamanho: [46, 30] },
    predios: [
      {
        slug: 'ESTÁDIO',
        pos: [-10, -44],
        size: [18, 8, 14],
        cor: PALETA3D.predios.ESTÁDIO,
        pedido: 'Onde rola jogo e a torcida comemora? Me leva no estádio?',
        chegada: 'Olha o estádio! Que gramado grande e que torcida animada!',
      },
    ],
  },
  {
    slug: 'SHOPPING',
    corChao: PALETA3D.chaoShopping,
    chao: { centro: [112, -46], tamanho: [66, 42] },
    predios: [
      {
        slug: 'SHOPPING',
        pos: [106, -50],
        size: [24, 8, 16],
        cor: PALETA3D.predios.SHOPPING,
        pedido: 'Onde tem várias lojas e passeios num lugar só? Me leva no shopping?',
        chegada: 'Uau! Então isso é um shopping! Tem lojas, vitrines e espaços pra passear!',
      },
    ],
  },
  {
    slug: 'SÍTIO',
    corChao: PALETA3D.chaoSitio,
    chao: { centro: [-102, -46], tamanho: [52, 42] },
    predios: [
      {
        slug: 'SÍTIO',
        pos: [-102, -48],
        size: [18, 5, 14],
        cor: PALETA3D.predios.SÍTIO,
        pedido: 'Onde tem pasto, bichos e natureza bem tranquila? Me leva no sítio?',
        chegada: 'Uau! Então isso é um sítio! Aqui o ritmo é calmo, com pasto, rio e bichos!',
      },
    ],
  },
  {
    slug: 'BOMBEIROS',
    corChao: PALETA3D.chaoBombeiros,
    chao: { centro: [-56, -54], tamanho: [36, 30] },
    predios: [
      {
        slug: 'BOMBEIROS',
        pos: [-56, -56],
        size: [16, 8, 12],
        cor: PALETA3D.predios.BOMBEIROS,
        pedido: 'Onde ficam os caminhões vermelhos que ajudam a cidade? Me leva nos bombeiros?',
        chegada: 'Chegamos aos bombeiros! Aqui ficam os caminhões, mangueiras e a turma que cuida da segurança!',
      },
    ],
  },
  {
    slug: 'TREM',
    corChao: PALETA3D.chaoTrem,
    chao: { centro: [46, -64], tamanho: [48, 28] },
    predios: [
      {
        slug: 'TREM',
        pos: [46, -66],
        size: [20, 7, 12],
        cor: PALETA3D.predios.TREM,
        pedido: 'Piuí! Onde a gente pega o trem nos trilhos? Me leva na estação?',
        chegada: 'A estação de trem! Olha a plataforma onde os vagões encostam para viajar!',
      },
    ],
  },
  {
    slug: 'MUSEU',
    corChao: PALETA3D.chaoMuseu,
    chao: { centro: [-78, 98], tamanho: [44, 34] },
    predios: [
      {
        slug: 'MUSEU',
        pos: [-78, 96],
        size: [18, 8, 14],
        cor: PALETA3D.predios.MUSEU,
        pedido: 'Onde ficam guardadas histórias antigas, fósseis e obras de arte? Me leva no museu?',
        chegada: 'Olha o museu! Aqui a gente descobre histórias antigas, dinossauros e muita arte!',
      },
    ],
  },
  {
    slug: 'AEROPORTO',
    corChao: PALETA3D.chaoAeroporto,
    chao: { centro: [86, 102], tamanho: [56, 36] },
    predios: [
      {
        slug: 'AEROPORTO',
        pos: [86, 100],
        size: [22, 8, 14],
        cor: PALETA3D.predios.AEROPORTO,
        pedido: 'Onde os aviões decolam pro céu? Me leva no aeroporto?',
        chegada: 'O aeroporto! Olha a torre de controle e a pista de onde os aviões levantam voo!',
      },
    ],
  },
];

export const TODOS_PREDIOS = BAIRROS.flatMap((b) =>
  b.predios.map((p) => ({ ...p, bairro: b.slug }))
);
