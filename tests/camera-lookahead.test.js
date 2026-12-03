import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CAMERA_SUAVE,
  avancarFocoCamera,
  calcularFatorZoomVelocidade,
  criarEstadoCamera,
} from '../src/visual/camera-suave.js';

test('calcularFatorZoomVelocidade: mantem 1 em baixa velocidade e abre suavemente em alta/boost', () => {
  assert.equal(calcularFatorZoomVelocidade(0, 0), 1);
  assert.equal(calcularFatorZoomVelocidade(3.5, 0), 1);

  const velNormal = calcularFatorZoomVelocidade(14, 0);
  const velBoost = calcularFatorZoomVelocidade(18, 0);

  assert.ok(velNormal < 1 && velNormal > CAMERA_SUAVE.zoomMinFator);
  assert.equal(velBoost, CAMERA_SUAVE.zoomMinFator);
});

test('calcularFatorZoomVelocidade: Modo Tranquilo trava fator em 1 mesmo em alta velocidade', () => {
  assert.equal(calcularFatorZoomVelocidade(18, 0, { tranquilo: true }), 1);
});

test('avancarFocoCamera: suaviza abertura de zoom em velocidade e retorna a 1 ao parar', () => {
  const estado = criarEstadoCamera();
  avancarFocoCamera(estado, { x: 0, z: 0 }, { x: 0, z: 0 }, 1 / 60);
  assert.equal(estado.fatorZoomVel, 1);

  for (let i = 0; i < 60; i++) {
    avancarFocoCamera(estado, { x: i * 0.25, z: 0 }, { x: 16, z: 0 }, 1 / 60);
  }
  assert.ok(estado.fatorZoomVel < 0.94, 'deve abrir o enquadramento em velocidade alta');

  for (let i = 0; i < 120; i++) {
    avancarFocoCamera(estado, { x: 15, z: 0 }, { x: 0, z: 0 }, 1 / 60);
  }
  assert.ok(estado.fatorZoomVel > 0.99, 'deve retornar suavemente ao zoom padrao ao parar');
});

test('contrato CameraFollow.jsx: aplica fatorZoomVel no zoomAlvo da camera ortografica', () => {
  const src = fs.readFileSync('src/components/CameraFollow.jsx', 'utf8');
  assert.match(src, /estado\.fatorZoomVel/);
  assert.match(src, /zoom \* passeio\.fatorZoomAtual \* fatorZoomVel/);
});
