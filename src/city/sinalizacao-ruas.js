import * as THREE from 'three';
import { CAMINHOS, LARGURA_RUA, TENSAO_RUA } from './ruas.js';

// Raio ao redor de outra via onde o tracejado central para antes do cruzamento.
export const RAIO_CRUZAMENTO_FAIXA = LARGURA_RUA * 0.62; // ~5.27u

// Raio onde a linha branca lateral interrompe para não riscar por cima da pista cruzada.
export const RAIO_CRUZAMENTO_BORDA = LARGURA_RUA * 0.54; // ~4.59u

// Margem ao redor das faixas de pedestres para o traço amarelo (1.45u) nunca invadir as listras brancas.
export const MARGEM_TRAVESSIA_FAIXA = 1.4;

// 5 listras paralelas ao fluxo da via: ocupam 5.45u dentro da pista de 8.5u (folga > 1.5u por lado).
export const PASSOS_FAIXA_PEDESTRES = Object.freeze([-2.4, -1.2, 0, 1.2, 2.4]);
export const LARGURA_TIRA_PEDESTRE = 0.65;
export const COMPRIMENTO_TIRA_PEDESTRE = 3.2;
const LARGURA_TOTAL_TRAVESSIA =
  Math.abs(PASSOS_FAIXA_PEDESTRES[0]) * 2 + LARGURA_TIRA_PEDESTRE;

const ANCORAS_TRAVESSIAS = Object.freeze([
  Object.freeze({ id: 'posto', aprox: Object.freeze([-66, 36]) }),
  Object.freeze({ id: 'mercado', aprox: Object.freeze([78, 36.5]) }),
  Object.freeze({ id: 'parque-zoo', aprox: Object.freeze([9.5, 83]) }),
]);

function alinharTravessiaNaMalha(ancora, curvas) {
  let melhor = null;
  for (let caminhoId = 0; caminhoId < curvas.length; caminhoId += 1) {
    const curva = curvas[caminhoId];
    const passos = 400;
    for (let i = 0; i <= passos; i += 1) {
      const u = i / passos;
      const p = curva.getPointAt(u);
      const dx = p.x - ancora.aprox[0];
      const dz = p.z - ancora.aprox[1];
      const d2 = dx * dx + dz * dz;
      if (!melhor || d2 < melhor.d2) {
        const tan = curva.getTangentAt(u);
        const norm = Math.hypot(tan.x, tan.z) || 1;
        const tx = tan.x / norm;
        const tz = tan.z / norm;
        melhor = {
          d2,
          caminhoId,
          centro: Object.freeze([p.x, p.z]),
          tangente: Object.freeze([tx, tz]),
          normal: Object.freeze([tz, -tx]),
          angulo: Math.atan2(tx, tz),
        };
      }
    }
  }

  return Object.freeze({
    id: ancora.id,
    caminhoId: melhor.caminhoId,
    centro: melhor.centro,
    tangente: melhor.tangente,
    normal: melhor.normal,
    angulo: melhor.angulo,
    largura: LARGURA_TOTAL_TRAVESSIA,
    comprimento: COMPRIMENTO_TIRA_PEDESTRE,
  });
}

const CURVAS_VIARIAS = CAMINHOS.map(
  (c) =>
    new THREE.CatmullRomCurve3(
      c.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'catmullrom',
      TENSAO_RUA
    )
);

export const TRAVESSIAS_PEDESTRES = Object.freeze(
  ANCORAS_TRAVESSIAS.map((ancora) => alinharTravessiaNaMalha(ancora, CURVAS_VIARIAS))
);

/**
 * Gera as listras instanciáveis de todas as travessias, alinhadas ao eixo real da rua.
 */
export function gerarTirasFaixasPedestres(travessias = TRAVESSIAS_PEDESTRES) {
  return travessias.flatMap((t) => {
    const rot = Object.freeze([-Math.PI / 2, 0, t.angulo]);
    const escala = Object.freeze([LARGURA_TIRA_PEDESTRE, COMPRIMENTO_TIRA_PEDESTRE]);
    return PASSOS_FAIXA_PEDESTRES.map((off) =>
      Object.freeze({
        travessiaId: t.id,
        caminhoId: t.caminhoId,
        pos: Object.freeze([t.centro[0] + t.normal[0] * off, t.centro[1] + t.normal[1] * off]),
        rot,
        escala,
      })
    );
  });
}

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
    const dx = x - t.centro[0];
    const dz = z - t.centro[1];
    const projNorm = Math.abs(dx * t.normal[0] + dz * t.normal[1]);
    const projTan = Math.abs(dx * t.tangente[0] + dz * t.tangente[1]);
    if (
      projNorm <= t.largura / 2 + margem &&
      projTan <= t.comprimento / 2 + margem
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
