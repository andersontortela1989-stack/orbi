/**
 * Layouts geométricos da Fase 2 (Bombeiros, Trem, Museu e Aeroporto).
 * Coordenadas locais ao centro de cada prédio em src/city/bairros.js.
 */

export const BOMBEIROS_LAYOUT = Object.freeze({
  size: Object.freeze([16, 8, 12]),
  torre: Object.freeze({ x: 5.2, z: -2.6, w: 3.6, h: 12.2, l: 3.6 }),
  caminhao: Object.freeze({ x: 12.2, z: 0.8, w: 5.4, l: 2.6 }),
  hidrante: Object.freeze({ x: -11.4, z: 5.0, r: 0.6 }),
});

export const TREM_LAYOUT = Object.freeze({
  size: Object.freeze([20, 7, 12]),
  trilhos: Object.freeze({ x: 0, z: -9.5, w: 46, l: 2.8 }),
  // Deslocada para o lado leste (+X) para ficar 100% visível na câmera isométrica
  composicao: Object.freeze({ x: 14.2, z: -9.5, w: 16.4, l: 2.4 }),
});

export const MUSEU_LAYOUT = Object.freeze({
  size: Object.freeze([18, 8, 14]),
  cupula: Object.freeze({ x: 0, z: 0, raio: 3.8 }),
  // Trazida para a praça frontal oeste (+Z) para não ficar atrás da quina do prédio
  esculturaOeste: Object.freeze({ x: -13.5, z: 8.5, w: 3.2, l: 3.2 }),
  fossilLeste: Object.freeze({ x: 14.2, z: 1.5, w: 3.6, l: 3.2 }),
});

export const AEROPORTO_LAYOUT = Object.freeze({
  size: Object.freeze([22, 8, 14]),
  torre: Object.freeze({ x: -16.5, z: -1.5, w: 4.2, h: 13.8, l: 4.2 }),
  pista: Object.freeze({ x: 0, z: -12.2, w: 50, l: 5.2 }),
  aviao: Object.freeze({ x: 17.5, z: 1.5, w: 7.4, l: 6.4 }),
  biruta: Object.freeze({ x: 23.0, z: -8.0, r: 0.8 }),
});
