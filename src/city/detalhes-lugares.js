/**
 * Coordenadas locais dos adereços e pontos de luz noturna da Fase 3:
 * Sítio, Parque, Mercado, Padaria e Vet (sem colisores extras).
 */
export const SITIO_CELEIRO = Object.freeze({
  pos: Object.freeze([-18.5, -11.5]),
  size: Object.freeze([6.4, 4.0, 5.2]),
});

export const SITIO_FENOS = Object.freeze([
  Object.freeze([-14.0, -11.6]),
  Object.freeze([-12.6, -12.0]),
  Object.freeze([-13.3, -10.4]),
]);

export const SITIO_LAMPIOES = Object.freeze([
  Object.freeze([-4.4, 9.2]),
  Object.freeze([4.4, 9.2]),
  Object.freeze([3.8, 3.8]),
  Object.freeze([-15.2, -8.4]),
]);

export const PARQUE_BALIZADORES = Object.freeze([
  Object.freeze([-8.2, 4.8]),
  Object.freeze([8.2, 4.8]),
  Object.freeze([-8.2, -4.8]),
  Object.freeze([8.2, -4.8]),
  Object.freeze([-2.2, 7.6]),
  Object.freeze([2.2, 7.6]),
]);

export const MERCADO_DETALHES = Object.freeze({
  bancas: Object.freeze([
    Object.freeze({ pos: Object.freeze([-4.5, 8.2]), corFruta: '#FF6B5A' }),
    Object.freeze({ pos: Object.freeze([4.5, 8.2]), corFruta: '#FFD15C' }),
  ]),
  postes: Object.freeze([
    Object.freeze([-7.2, 8.6]),
    Object.freeze([7.2, 8.6]),
  ]),
});

export const PADARIA_DETALHES = Object.freeze({
  mesas: Object.freeze([
    Object.freeze([8.2, -1.4]),
    Object.freeze([8.2, 2.8]),
  ]),
  postes: Object.freeze([
    Object.freeze([7.8, 0.7]),
    Object.freeze([-6.6, 7.0]),
  ]),
});

export const VET_DETALHES = Object.freeze({
  casinha: Object.freeze([4.2, 7.6]),
  canteiro: Object.freeze([7.3, 0.2]),
  postes: Object.freeze([
    Object.freeze([-4.8, 7.4]),
    Object.freeze([4.8, 7.4]),
  ]),
});

export const SLUGS_DETALHES_LUGAR = Object.freeze(['MERCADO', 'PADARIA', 'VET']);

export const RECOMPENSAS_FASE2_MUNDO = Object.freeze({
  MUSEU: Object.freeze({
    flag: 'fossil_museu_exposto',
    pos: Object.freeze([9.5, 9.6]),
  }),
  AEROPORTO: Object.freeze({
    flag: 'mala_viagem_entregue',
    pos: Object.freeze([8.8, 9.4]),
  }),
});

export const FASE2_LUZES = Object.freeze({
  BOMBEIROS: Object.freeze([
    Object.freeze([-8.8, 7.6]),
    Object.freeze([8.8, 7.6]),
  ]),
  TREM: Object.freeze([
    Object.freeze([-8.2, 7.6]),
    Object.freeze([8.2, 7.6]),
  ]),
  MUSEU: Object.freeze([
    Object.freeze([-8.4, 9.2]),
    Object.freeze([4.2, 9.2]),
  ]),
  AEROPORTO: Object.freeze({
    postes: Object.freeze([
      Object.freeze([-9.2, 8.6]),
      Object.freeze([4.4, 8.6]),
    ]),
    balizadoresPista: Object.freeze([-20, -12, -4, 4, 12, 20]),
  }),
});

export const SHOPPING_LUZES = Object.freeze([
  Object.freeze([-13.2, 8.6]),
  Object.freeze([13.2, 8.6]),
  Object.freeze([13.2, -5.2]),
]);
