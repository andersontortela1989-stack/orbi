/**
 * Layout geométrico da PIZZA detalhada (coordenadas locais ao centro [-12, 15]).
 *
 * Mantém a pegada histórica [12, 6, 12] e o colisor único do Building.
 * Todos os adereços externos (motinha de entrega, mesinhas com guarda-sóis e
 * floreiras) ficam sobre a calçada, sem colisores novos e com folga ampla para
 * o GATO ([-14, 32]), o cão da carona ([-9, 1]) e as moedas ([0, 11]).
 */

export const PIZZA_TELHADO = Object.freeze({
  x: 0.4,
  z: 0.4,
  raio: 3.1,
  chamine: Object.freeze({ x: -3.9, z: -3.9 }),
});

export const PATIO_PIZZA = Object.freeze({
  moto: Object.freeze({ x: -4.2, z: 7.0, w: 2.1, l: 0.95 }),
  mesas: Object.freeze([
    { id: 'mesa-frente', x: 4.2, z: 7.0, corGuardaSol: 'coral' },
    { id: 'mesa-leste',  x: 7.0, z: 2.2, corGuardaSol: 'grass' },
  ]),
  floreiras: Object.freeze([
    { id: 'fp-esq', x: -2.25, z: 6.55 },
    { id: 'fp-dir', x:  2.25, z: 6.55 },
  ]),
});

export const PIZZA_LAYOUT = Object.freeze({
  size: Object.freeze([12, 6, 12]),
  telhado: PIZZA_TELHADO,
  patio: PATIO_PIZZA,
});
