import { CAMERA_2_5D } from './world-style.js';

export const CAMERA_SUAVE = Object.freeze({
  dtMax: 0.05,
  lerpFoco: Math.max(CAMERA_2_5D.lerp, 5.2),
  lerpAntecipacao: 2.8,
  fatorVelocidade: 0.24,
  alcanceMax: 3.4,
  velMinima: 0.6,
  zoomVelMin: 4.0,
  zoomVelMax: 18.0,
  zoomMinFator: 0.88,
  lerpZoomVel: 3.2,
});

export function criarEstadoCamera() {
  return {
    iniciado: false,
    focoX: 0,
    focoZ: 0,
    antX: 0,
    antZ: 0,
    fatorZoomVel: 1,
  };
}

/** Calcula o adiantamento sutil da câmera na direção do movimento do carro. */
export function calcularAntecipacao(vx = 0, vz = 0, { tranquilo = false } = {}) {
  if (tranquilo) return { x: 0, z: 0 };
  const vel = Math.hypot(vx, vz);
  if (vel < CAMERA_SUAVE.velMinima) return { x: 0, z: 0 };

  const desejado = Math.min(vel * CAMERA_SUAVE.fatorVelocidade, CAMERA_SUAVE.alcanceMax);
  const escala = desejado / vel;
  return { x: vx * escala, z: vz * escala };
}

/**
 * Abertura sutil do enquadramento (zoom-out) em velocidade alta e mini-embalo,
 * ampliando a leitura de esquinas e curvas. Travado em 1 no Modo Tranquilo.
 */
export function calcularFatorZoomVelocidade(vx = 0, vz = 0, { tranquilo = false } = {}) {
  if (tranquilo) return 1;
  const vel = Math.hypot(vx, vz);
  if (vel <= CAMERA_SUAVE.zoomVelMin) return 1;
  const faixa = Math.max(1, CAMERA_SUAVE.zoomVelMax - CAMERA_SUAVE.zoomVelMin);
  const t = Math.min(1, (vel - CAMERA_SUAVE.zoomVelMin) / faixa);
  return 1 - t * (1 - CAMERA_SUAVE.zoomMinFator);
}

/**
 * Avança o ponto de foco da câmera de forma independente de FPS.
 * - Primeiro frame: encaixa direto no carro (sem voo vindo da origem).
 * - Frames seguintes: suaviza antecipação e foco com dt limitado.
 */
export function avancarFocoCamera(estado, alvo, velocidade, dt, { tranquilo = false } = {}) {
  const dtSeguro = Math.min(Math.max(Number(dt) || 0, 0), CAMERA_SUAVE.dtMax);

  if (!estado.iniciado) {
    estado.iniciado = true;
    estado.focoX = alvo.x;
    estado.focoZ = alvo.z;
    estado.antX = 0;
    estado.antZ = 0;
    estado.fatorZoomVel = 1;
    return estado;
  }

  const antAlvo = calcularAntecipacao(velocidade?.x ?? 0, velocidade?.z ?? 0, { tranquilo });
  const alphaAnt = 1 - Math.exp(-CAMERA_SUAVE.lerpAntecipacao * dtSeguro);
  estado.antX += (antAlvo.x - estado.antX) * alphaAnt;
  estado.antZ += (antAlvo.z - estado.antZ) * alphaAnt;

  const desejadoX = alvo.x + estado.antX;
  const desejadoZ = alvo.z + estado.antZ;
  const alphaFoco = 1 - Math.exp(-CAMERA_SUAVE.lerpFoco * dtSeguro);
  estado.focoX += (desejadoX - estado.focoX) * alphaFoco;
  estado.focoZ += (desejadoZ - estado.focoZ) * alphaFoco;

  const zoomVelAlvo = calcularFatorZoomVelocidade(
    velocidade?.x ?? 0,
    velocidade?.z ?? 0,
    { tranquilo }
  );
  const alphaZoom = 1 - Math.exp(-CAMERA_SUAVE.lerpZoomVel * dtSeguro);
  const atualZoom = Number.isFinite(estado.fatorZoomVel) ? estado.fatorZoomVel : 1;
  estado.fatorZoomVel = atualZoom + (zoomVelAlvo - atualZoom) * alphaZoom;

  return estado;
}
