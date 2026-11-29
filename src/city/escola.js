import { TINTAS } from '../brand/paleta3d.js';

/**
 * Layout geométrico da ESCOLA detalhada + Pátio de Educação Física
 * (coordenadas locais ao centro [0, 38]).
 *
 * Mantém a pegada histórica [16, 7, 12], o colisor único e a altura da calçada
 * (topo em y = 0.215) exigidos pela Horta (src/school/horta-mundo.js). Toda a
 * faixa leste x ∈ [8.0, 10.2], z ∈ [-4.8, 4.8] permanece 100% livre para os
 * 3 canteiros e brotos da aventura da Horta.
 *
 * O Pátio de Educação Física ocupa o espaço cinza livre a oeste (-X):
 * mundo x ∈ [-28.2, -11.4], z ∈ [33.5, 44.9] — dentro do CENTRO ([-35..35]×[-6..54]),
 * abaixo do Posto (z <= 32) e longe das moedas em x = -37.5.
 */

// Janelas da fachada frontal (+Z): 2 pares no térreo + 4 no 2º andar
export const JANELAS_FRENTE = Object.freeze([
  { id: 'jf-e1', x: -5.6, y: 2.0,  w: 2.3, h: 1.55 },
  { id: 'jf-d1', x:  5.6, y: 2.0,  w: 2.3, h: 1.55 },
  { id: 'jf-e2', x: -5.6, y: 4.75, w: 2.3, h: 1.4 },
  { id: 'jf-c1', x: -2.4, y: 4.45, w: 1.9, h: 1.25 },
  { id: 'jf-c2', x:  2.4, y: 4.45, w: 1.9, h: 1.25 },
  { id: 'jf-d2', x:  5.6, y: 4.75, w: 2.3, h: 1.4 },
]);

// Janelas nas laterais (+X voltada para a Horta e -X voltada para a Quadra)
export const JANELAS_LATERAIS = Object.freeze([
  { id: 'jl-1', z: -3.0, y: 2.0,  l: 2.4, h: 1.5 },
  { id: 'jl-2', z:  3.0, y: 2.0,  l: 2.4, h: 1.5 },
  { id: 'jl-3', z: -3.0, y: 4.75, l: 2.4, h: 1.4 },
  { id: 'jl-4', z:  3.0, y: 4.75, l: 2.4, h: 1.4 },
]);

// Elementos externos sobre a calçada frontal (sem colisores, fora da entrada e da Horta)
export const PATIO_ESCOLA = Object.freeze({
  onibus: Object.freeze({ x: -5.8, z: 7.05, w: 3.6, l: 1.55 }),
  mastro: Object.freeze({ x: -8.35, z: 6.7 }),
  amarelinha: Object.freeze({ x: 0, z: 7.25 }),
  banco: Object.freeze({ x: 5.7, z: 7.05 }),
  floreiras: Object.freeze([
    { id: 'fe-esq', x: -3.4, z: 6.65 },
    { id: 'fe-dir', x:  3.4, z: 6.65 },
  ]),
});

// Pátio de Educação Física a oeste (-X) da Escola (sem colisores)
export const QUADRA_ESCOLA = Object.freeze({
  x: -19.8,
  z: 1.2,
  w: 16.8,
  l: 11.4,
  pisoW: 14.2,
  pisoL: 8.6,
  traveX: 6.85,
  arquibancadaZ: -4.95,
});

export const CORES_AMARELINHA = Object.freeze([
  TINTAS.coral,
  TINTAS.sun,
  TINTAS.blue,
  TINTAS.grass,
  TINTAS.violet,
]);

export const ESCOLA_LAYOUT = Object.freeze({
  size: Object.freeze([16, 7, 12]),
  janelasFrente: JANELAS_FRENTE,
  janelasLaterais: JANELAS_LATERAIS,
  patio: PATIO_ESCOLA,
  quadra: QUADRA_ESCOLA,
});
