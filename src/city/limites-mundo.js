/**
 * Limites físicos do mundo e rede de resgate do carro.
 * Mantém o carro sempre dentro do terreno 400×400 (evita queda no vazio)
 * e garante recuperação imediata caso escape por qualquer motivo.
 */

export const TAMANHO_CHAO = 400;
export const MEIO_CHAO = TAMANHO_CHAO / 2; // 200
export const LIMITE_DIRIGIVEL = 192;       // 8u de margem antes da borda visual
export const ALTURA_PAREDE = 12;
export const ESPESSURA_PAREDE = 2;

export const Y_RESGATE = -2.5;
export const POSICAO_RESGATE = Object.freeze([0, 1.2, 0]);

/**
 * 4 barreiras invisíveis (Norte, Sul, Oeste, Leste) para CuboidCollider do Rapier.
 * args = [meiaLargura, meiaAltura, meiaProfundidade].
 */
export const PAREDES_LIMITE = Object.freeze([
  Object.freeze({
    id: 'norte',
    pos: Object.freeze([0, ALTURA_PAREDE / 2, -(LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2)]),
    args: Object.freeze([LIMITE_DIRIGIVEL + ESPESSURA_PAREDE, ALTURA_PAREDE / 2, ESPESSURA_PAREDE / 2]),
  }),
  Object.freeze({
    id: 'sul',
    pos: Object.freeze([0, ALTURA_PAREDE / 2, LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2]),
    args: Object.freeze([LIMITE_DIRIGIVEL + ESPESSURA_PAREDE, ALTURA_PAREDE / 2, ESPESSURA_PAREDE / 2]),
  }),
  Object.freeze({
    id: 'oeste',
    pos: Object.freeze([-(LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2), ALTURA_PAREDE / 2, 0]),
    args: Object.freeze([ESPESSURA_PAREDE / 2, ALTURA_PAREDE / 2, LIMITE_DIRIGIVEL + ESPESSURA_PAREDE]),
  }),
  Object.freeze({
    id: 'leste',
    pos: Object.freeze([LIMITE_DIRIGIVEL + ESPESSURA_PAREDE / 2, ALTURA_PAREDE / 2, 0]),
    args: Object.freeze([ESPESSURA_PAREDE / 2, ALTURA_PAREDE / 2, LIMITE_DIRIGIVEL + ESPESSURA_PAREDE]),
  }),
]);

/**
 * Retorna true se o carro caiu abaixo do chão ou escapou da área do terreno.
 */
export function precisaResgate(x = 0, y = 0, z = 0) {
  if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return true;
  if (y < Y_RESGATE) return true;
  const margem = MEIO_CHAO + 5;
  return Math.abs(x) > margem || Math.abs(z) > margem;
}
