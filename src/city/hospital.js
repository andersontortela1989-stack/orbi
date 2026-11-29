/**
 * Layout geométrico do HOSPITAL detalhado (coordenadas locais ao centro [20, 15]).
 *
 * Mantém a pegada histórica [14, 10, 14] e o colisor único do Building.
 * Todos os adereços externos (ambulância, floreiras, banco e totem) assentam
 * sobre a calçada frontal (+Z), sem colisores novos e longe das moedas e ruas.
 */

// Janelas frontais (+Z): 2 no térreo + 3 no 2º andar + 3 no 3º andar
export const JANELAS_HOSPITAL_FRENTE = Object.freeze([
  { id: 'hf-1e', x: -4.6, y: 1.9, w: 2.4, h: 1.4 },
  { id: 'hf-1d', x:  4.6, y: 1.9, w: 2.4, h: 1.4 },
  { id: 'hf-2e', x: -4.6, y: 4.7, w: 2.4, h: 1.4 },
  { id: 'hf-2c', x:  0.0, y: 4.7, w: 2.6, h: 1.4 },
  { id: 'hf-2d', x:  4.6, y: 4.7, w: 2.4, h: 1.4 },
  { id: 'hf-3e', x: -4.6, y: 7.4, w: 2.4, h: 1.35 },
  { id: 'hf-3d', x:  4.6, y: 7.4, w: 2.4, h: 1.35 },
]);

// Janelas laterais (+X e -X): 3 andares
export const JANELAS_HOSPITAL_LATERAIS = Object.freeze([
  { id: 'hl-1a', z: -3.6, y: 1.9, l: 2.6, h: 1.4 },
  { id: 'hl-1b', z:  3.6, y: 1.9, l: 2.6, h: 1.4 },
  { id: 'hl-2a', z: -3.6, y: 4.7, l: 2.6, h: 1.4 },
  { id: 'hl-2b', z:  3.6, y: 4.7, l: 2.6, h: 1.4 },
  { id: 'hl-3a', z: -3.6, y: 7.4, l: 2.6, h: 1.35 },
  { id: 'hl-3b', z:  3.6, y: 7.4, l: 2.6, h: 1.35 },
]);

export const HELIPONTO_HOSPITAL = Object.freeze({
  x: 0.4,
  z: 0.8,
  raio: 3.7,
});

// Elementos externos sobre a calçada frontal (+Z, sem colisores)
export const PATIO_HOSPITAL = Object.freeze({
  ambulancia: Object.freeze({ x: -4.7, z: 8.05, w: 3.5, l: 1.55 }),
  banco: Object.freeze({ x: 4.1, z: 8.1 }),
  totem: Object.freeze({ x: 6.3, z: 8.0 }),
  floreiras: Object.freeze([
    { id: 'fh-esq', x: -2.4, z: 7.65 },
    { id: 'fh-dir', x:  2.4, z: 7.65 },
  ]),
});

export const HOSPITAL_LAYOUT = Object.freeze({
  size: Object.freeze([14, 10, 14]),
  janelasFrente: JANELAS_HOSPITAL_FRENTE,
  janelasLaterais: JANELAS_HOSPITAL_LATERAIS,
  heliponto: HELIPONTO_HOSPITAL,
  patio: PATIO_HOSPITAL,
});
