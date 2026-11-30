import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMERA_SUAVE,
  avancarFocoCamera,
  calcularAntecipacao,
  criarEstadoCamera,
} from '../src/visual/camera-suave.js';

test('câmera suave: primeiro frame encaixa direto no carro sem salto da origem', () => {
  const st = criarEstadoCamera();
  avancarFocoCamera(st, { x: 42, z: -18 }, { x: 8, z: 0 }, 0.016);
  assert.equal(st.iniciado, true);
  assert.equal(st.focoX, 42);
  assert.equal(st.focoZ, -18);
  assert.equal(st.antX, 0);
  assert.equal(st.antZ, 0);
});

test('câmera suave: antecipa sutilmente na direção da velocidade e respeita alcance máximo', () => {
  const parado = calcularAntecipacao(0.2, 0.1);
  assert.deepEqual(parado, { x: 0, z: 0 });

  const andando = calcularAntecipacao(10, 0);
  assert.ok(andando.x > 1 && andando.x <= CAMERA_SUAVE.alcanceMax);
  assert.equal(andando.z, 0);

  const rapido = calcularAntecipacao(50, 50);
  assert.ok(Math.hypot(rapido.x, rapido.z) <= CAMERA_SUAVE.alcanceMax + 1e-6);
});

test('câmera suave: Modo Tranquilo zera antecipação', () => {
  const tranquilo = calcularAntecipacao(15, -10, { tranquilo: true });
  assert.deepEqual(tranquilo, { x: 0, z: 0 });
});

test('câmera suave: trava dt alto para evitar solavanco após troca de aba', () => {
  const stA = criarEstadoCamera();
  const stB = criarEstadoCamera();
  avancarFocoCamera(stA, { x: 0, z: 0 }, { x: 0, z: 0 }, 0.016);
  avancarFocoCamera(stB, { x: 0, z: 0 }, { x: 0, z: 0 }, 0.016);

  avancarFocoCamera(stA, { x: 20, z: 0 }, { x: 10, z: 0 }, 0.05);
  avancarFocoCamera(stB, { x: 20, z: 0 }, { x: 10, z: 0 }, 5.0);

  assert.equal(stA.focoX, stB.focoX);
  assert.equal(stA.antX, stB.antX);
});
