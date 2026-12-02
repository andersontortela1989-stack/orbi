import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  alternarModoCamera,
  avancarEstadoPasseio,
  criarEstadoPasseio,
  MODOS_CAMERA,
  normalizarModoCamera,
} from '../src/visual/camera-passeio.js';

test('Fatia B: alterna entre cidade e passeio e trava em cidade no Modo Tranquilo', () => {
  assert.equal(alternarModoCamera('cidade', { tranquilo: false }), 'passeio');
  assert.equal(alternarModoCamera('passeio', { tranquilo: false }), 'cidade');
  assert.equal(alternarModoCamera('passeio', { tranquilo: true }), 'cidade');
  assert.equal(normalizarModoCamera('passeio', { tranquilo: true }), 'cidade');
});

test('Fatia B: avança zoom/alvo suavemente rumo ao modo passeio sem ultrapassar alvo', () => {
  const estado = criarEstadoPasseio('cidade');
  for (let i = 0; i < 30; i++) {
    avancarEstadoPasseio(estado, 'passeio', 0.016, { tranquilo: false });
  }
  assert.ok(estado.fatorZoomAtual > 1.05 && estado.fatorZoomAtual <= MODOS_CAMERA.passeio.fatorZoom);
  assert.ok(estado.deltaYAtual < 0 && estado.deltaYAtual >= MODOS_CAMERA.passeio.deltaY);
});
