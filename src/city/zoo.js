import { TINTAS } from '../brand/paleta3d.js';

/**
 * Layout geométrico ampliado do ZOO educativo (coordenadas locais ao centro [14, 78]).
 *
 * Limites do chão do bairro PARQUE: centro [0, 74], tamanho [58, 40]
 * -> x ∈ [-29, 29], z ∈ [54, 94] (em coords locais ao ZOO: x ∈ [-43, 15], z ∈ [-24, 16]).
 * O ramal da rua passa em [7, 76] -> [20, 78] (z local ≈ -2..0, x local ≈ -7..+6),
 * o VET fica em [24, 56] (x local ≈ +10, z local ≈ -22) e o VACA em [0, 84] (x local = -14, z local = +6).
 */

export const RECINTOS_ZOO = Object.freeze([
  // 1. Savana (norte-leste): Girafa + Leão, longe do VET (z local -22) e da rua
  { id: 'savana',   x:  4.2, z: -11.4, w: 7.6, l: 4.4, corCerca: TINTAS.sun },
  // 2. Águas e Elefante (leste, fora da rua z=78 e dentro da borda x=29 -> max x local <= 14.2)
  { id: 'aguas',    x:  9.8, z:  -3.6, w: 7.6, l: 4.6, corCerca: TINTAS.blue },
  // 3. Floresta / Fauna (sudeste-sul, bem dentro do bairro z<=94 -> max z local <= 13.8)
  { id: 'floresta', x:  8.8, z:   9.2, w: 9.2, l: 4.6, corCerca: TINTAS.grass },
]);

export const PORTAL_ZOO = Object.freeze({
  x: 0,
  z: 6.4,
  w: 4.4,
  h: 2.9,
});

export const ZOO_LAYOUT = Object.freeze({
  size: Object.freeze([12, 6, 12]),
  portal: PORTAL_ZOO,
  recintos: RECINTOS_ZOO,
});
