import { LARGURA_RUA } from './ruas.js';

// Raio ao redor de outra via onde o tracejado central para antes do cruzamento.
export const RAIO_CRUZAMENTO_FAIXA = LARGURA_RUA * 0.62; // ~5.27u

// Raio onde a linha branca lateral interrompe para não riscar por cima da pista cruzada.
export const RAIO_CRUZAMENTO_BORDA = LARGURA_RUA * 0.54; // ~4.59u

// Margem ao redor das faixas de pedestres para o traço amarelo (1.45u) nunca invadir as listras brancas.
export const MARGEM_TRAVESSIA_FAIXA = 1.4;

export const PASSOS_FAIXA_PEDESTRES = Object.freeze([-2.6, -1.3, 0, 1.3, 2.6]);

export const TRAVESSIAS_PEDESTRES = Object.freeze([
  Object.freeze({
    id: 'posto',
    centro: Object.freeze([-66, 36]),
    eixo: 'x',
    largura: 6.0,
    profundidade: 5.5,
    escalaTira: Object.freeze([0.8, 5.5]),
  }),
  Object.freeze({
    id: 'mercado',
    centro: Object.freeze([78, 36.5]),
    eixo: 'x',
    largura: 6.0,
    profundidade: 6.5,
    escalaTira: Object.freeze([0.8, 6.5]),
  }),
  Object.freeze({
    id: 'parque-zoo',
    centro: Object.freeze([9.5, 83]),
    eixo: 'z',
    largura: 6.5,
    profundidade: 6.0,
    escalaTira: Object.freeze([6.5, 0.8]),
  }),
]);

/**
 * Retorna true se o ponto (x, z) cair dentro da faixa de outra via (outroId !== caminhoId).
 */
export function pontoEmOutraRua(x, z, caminhoId, amostrasPorCaminho, raio) {
  const r2 = raio * raio;
  for (let outroId = 0; outroId < amostrasPorCaminho.length; outroId += 1) {
    if (outroId === caminhoId) continue;
    const pontos = amostrasPorCaminho[outroId];
    for (let i = 0; i < pontos.length; i += 1) {
      const dx = x - pontos[i].x;
      const dz = z - pontos[i].z;
      if (dx * dx + dz * dz < r2) return true;
    }
  }
  return false;
}

/**
 * Retorna true se o ponto (x, z) cair sobre ou muito próximo de uma faixa de pedestres.
 */
export function pontoEmTravessia(
  x,
  z,
  travessias = TRAVESSIAS_PEDESTRES,
  margem = MARGEM_TRAVESSIA_FAIXA
) {
  for (let i = 0; i < travessias.length; i += 1) {
    const t = travessias[i];
    const meiaLargura = t.largura / 2 + margem;
    const meiaProfundidade = t.profundidade / 2 + margem;
    if (
      Math.abs(x - t.centro[0]) <= meiaLargura &&
      Math.abs(z - t.centro[1]) <= meiaProfundidade
    ) {
      return true;
    }
  }
  return false;
}

/**
 * Filtra traços centrais que cairiam dentro de cruzamentos, forquilhas ou faixas de pedestres.
 */
export function filtrarFaixasForaDeCruzamento(
  faixas,
  amostrasPorCaminho,
  raio = RAIO_CRUZAMENTO_FAIXA,
  travessias = TRAVESSIAS_PEDESTRES
) {
  return faixas.filter(
    (f) =>
      !pontoEmOutraRua(f.pos[0], f.pos[2], f.caminhoId, amostrasPorCaminho, raio) &&
      !pontoEmTravessia(f.pos[0], f.pos[2], travessias)
  );
}
