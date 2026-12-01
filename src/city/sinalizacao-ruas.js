import { LARGURA_RUA } from './ruas.js';

// Raio ao redor de outra via onde o tracejado central para antes do cruzamento.
export const RAIO_CRUZAMENTO_FAIXA = LARGURA_RUA * 0.62; // ~5.27u

// Raio onde a linha branca lateral interrompe para não riscar por cima da pista cruzada.
export const RAIO_CRUZAMENTO_BORDA = LARGURA_RUA * 0.54; // ~4.59u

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
 * Filtra traços centrais que cairiam dentro de cruzamentos ou forquilhas.
 */
export function filtrarFaixasForaDeCruzamento(
  faixas,
  amostrasPorCaminho,
  raio = RAIO_CRUZAMENTO_FAIXA
) {
  return faixas.filter(
    (f) => !pontoEmOutraRua(f.pos[0], f.pos[2], f.caminhoId, amostrasPorCaminho, raio)
  );
}
