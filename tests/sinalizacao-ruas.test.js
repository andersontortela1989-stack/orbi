import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  RAIO_CRUZAMENTO_BORDA,
  RAIO_CRUZAMENTO_FAIXA,
  filtrarFaixasForaDeCruzamento,
  pontoEmOutraRua,
} from '../src/city/sinalizacao-ruas.js';

test('sinalização de ruas: remove traços dentro de cruzamento e preserva trechos livres', () => {
  const amostras = [
    // Via 0: horizontal em z = 0
    [{ x: -20, z: 0 }, { x: -10, z: 0 }, { x: 0, z: 0 }, { x: 10, z: 0 }, { x: 20, z: 0 }],
    // Via 1: vertical em x = 0
    [{ x: 0, z: -20 }, { x: 0, z: -10 }, { x: 0, z: 0 }, { x: 0, z: 10 }, { x: 0, z: 20 }],
  ];

  const faixas = [
    { id: '0:0', caminhoId: 0, pos: [-15, 0.044, 0], rot: [0, 0, 0] },
    { id: '0:1', caminhoId: 0, pos: [2, 0.044, 0], rot: [0, 0, 0] }, // dentro do cruzamento
    { id: '1:0', caminhoId: 1, pos: [0, 0.044, 15], rot: [0, 0, 0] },
  ];

  const limpas = filtrarFaixasForaDeCruzamento(faixas, amostras, RAIO_CRUZAMENTO_FAIXA);
  assert.deepEqual(limpas.map((f) => f.id), ['0:0', '1:0']);
});

test('sinalização de ruas: linha lateral detecta cruzamento de outra pista sem auto-colisão', () => {
  const amostras = [
    [{ x: 0, z: 0 }, { x: 10, z: 0 }],
    [{ x: 10, z: -10 }, { x: 10, z: 0 }, { x: 10, z: 10 }],
  ];

  assert.equal(pontoEmOutraRua(0, 3.8, 0, amostras, RAIO_CRUZAMENTO_BORDA), false);
  assert.equal(pontoEmOutraRua(10, 3.8, 0, amostras, RAIO_CRUZAMENTO_BORDA), true);
});
