/**
 * POSTO (Fatia 5) — fonte única de ONDE fica o posto de gasolina. Render 3D e
 * zona de abastecimento em components/GasStation.jsx; mesmo padrão de
 * city/garagem.js.
 *
 * SERVIÇO ≠ DESTINO: o posto não entra em bairros.js (tudo lá ganha sensor de
 * chegada do GPS). Como a garagem, é prédio próprio + zona entra/sai + painel.
 *
 * Vizinhos que dependem desta posição: as fileiras de moedas do corredor do
 * PORTO (city/moedas.js), a quadra da ESCOLA (tests/escola-open.test.js) e os
 * baldes da aventura do parque (components/BaldesAventura.jsx).
 */

export const POSTO_POS = [-34, 24]; // [x, z] no plano
export const POSTO_SIZE = [12, 5, 12]; // [w, h, l] — referência da zona de abastecimento

// Loja de conveniência nos fundos (-Z): único volume com colisor físico
export const LOJA_POSTO = Object.freeze({
  x: 0,
  z: -4.1,
  w: 11.2,
  h: 4.1,
  l: 3.4,
});

// 4 pilares afastados nas bordas para liberar a entrada do carro sob a cobertura
export const PILARES_POSTO = Object.freeze([
  { id: 'p-fe', x: -5.1, z:  5.2 },
  { id: 'p-fd', x:  5.1, z:  5.2 },
  { id: 'p-me', x: -5.1, z: -0.6 },
  { id: 'p-md', x:  5.1, z: -0.6 },
]);

// 2 ilhas de bombas com corredor central amplo (4.2u livres) e leitura clara de cima
export const ILHAS_POSTO = Object.freeze([
  { id: 'ilha-esq', x: -3.2, z: 2.8, w: 2.2, l: 1.1 },
  { id: 'ilha-dir', x:  3.2, z: 2.8, w: 2.2, l: 1.1 },
]);

// Adereços sobre a calçada com respiro da quina e folga até a quadra da Escola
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
