import * as THREE from 'three';

const cache = new Map();

/**
 * Gera e guarda em cache uma textura circular de degradê radial para poças de
 * luz noturna no chão (sem criar pointLights pesados).
 */
export function obterTexturaLuzRadial(tom = 'quente') {
  if (typeof document === 'undefined') return null;
  if (cache.has(tom)) return cache.get(tom);

  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  if (tom === 'agua') {
    grad.addColorStop(0, 'rgba(130, 226, 255, 0.95)');
    grad.addColorStop(0.5, 'rgba(96, 200, 248, 0.42)');
    grad.addColorStop(1, 'rgba(96, 200, 248, 0)');
  } else {
    grad.addColorStop(0, 'rgba(255, 224, 140, 1)');
    grad.addColorStop(0.45, 'rgba(255, 217, 120, 0.48)');
    grad.addColorStop(1, 'rgba(255, 217, 120, 0)');
  }

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  cache.set(tom, tex);
  return tex;
}
