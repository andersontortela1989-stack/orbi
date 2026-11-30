export const BICHOS = [
  {
    slug: 'PATO',
    nome: 'Pato',
    pos: [-74, 42],
    heading: 0.6,
    pista: 'perto do porto e do lago',
    pistaCurta: 'PORTO?',
  },
  {
    slug: 'GATO',
    nome: 'Gato',
    pos: [-18, 36],
    heading: -2.2,
    pista: 'no meio das casas do centro',
    pistaCurta: 'CASAS?',
  },
  {
    slug: 'VACA',
    nome: 'Vaca',
    pos: [0, 122],
    heading: 0,
    pista: 'no gramado do parque',
    pistaCurta: 'PARQUE?',
  },
  {
    slug: 'GALINHA',
    nome: 'Galinha',
    pos: [104, 34],
    heading: -1.4,
    pista: 'perto do mercado e da padaria',
    pistaCurta: 'MERCADO?',
  },
  {
    slug: 'CACHORRO',
    nome: 'Cachorro',
    pos: [64, -22],
    heading: 2.3,
    pista: 'perto da garagem e do caminho do shopping',
    pistaCurta: 'GARAGEM?',
  },
];

export const BICHO_POR_SLUG = Object.freeze(
  Object.fromEntries(BICHOS.map((b) => [b.slug, b]))
);
