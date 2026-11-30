/**
 * POSTO (Fatia 5) — fonte única de ONDE fica o posto de gasolina.
 */

export const POSTO_POS = [-54, 34]; // [x, z] na avenida oeste (Cidade 2.0)
export const POSTO_SIZE = [12, 5, 12]; // [w, h, l] — referência da zona de abastecimento

export const LOJA_POSTO = Object.freeze({
  x: 0,
  z: -4.1,
  w: 11.2,
  h: 4.1,
  l: 3.4,
});

export const PILARES_POSTO = Object.freeze([
  { id: 'p-fe', x: -5.1, z:  5.2 },
  { id: 'p-fd', x:  5.1, z:  5.2 },
  { id: 'p-me', x: -5.1, z: -0.6 },
  { id: 'p-md', x:  5.1, z: -0.6 },
]);

export const ILHAS_POSTO = Object.freeze([
  { id: 'ilha-esq', x: -3.2, z: 2.8, w: 2.2, l: 1.1 },
  { id: 'ilha-dir', x:  3.2, z: 2.8, w: 2.2, l: 1.1 },
]);

export const PATIO_POSTO = Object.freeze({
  totem: Object.freeze({ x: 7.3, z: 6.1 }),
  calibrador: Object.freeze({ x: -6.8, z: 5.2 }),
});

export const POSTO_LAYOUT = Object.freeze({
  size: Object.freeze([...POSTO_SIZE]),
  loja: LOJA_POSTO,
  pilares: PILARES_POSTO,
  ilhas: ILHAS_POSTO,
  patio: PATIO_POSTO,
});
