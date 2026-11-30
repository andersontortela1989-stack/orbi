import { CAMERA_2_5D } from './world-style.js';

export const CAMERA_SUAVE = Object.freeze({
  dtMax: 0.05,
  lerpFoco: Math.max(CAMERA_2_5D.lerp, 5.2),
  lerpAntecipacao: 2.8,
  fatorVelocidade: 0.24,
  alcanceMax: 3.4,
  velMinima: 0.6,
});

export function criarEstadoCamera() {
  return {
    iniciado: false,
    focoX: 0,
    focoZ: 0,
    antX: 0,
    antZ: 0,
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

  return estado;
}
