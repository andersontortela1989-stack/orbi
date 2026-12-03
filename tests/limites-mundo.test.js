import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LIMITE_DIRIGIVEL,
  MEIO_CHAO,
  PAREDES_LIMITE,
  POSICAO_RESGATE,
  Y_RESGATE,
  precisaResgate,
} from '../src/city/limites-mundo.js';

test('PAREDES_LIMITE: cobre as 4 bordas dentro do terreno 400x400', () => {
  assert.equal(PAREDES_LIMITE.length, 4);
  const ids = PAREDES_LIMITE.map((p) => p.id).sort();
  assert.deepEqual(ids, ['leste', 'norte', 'oeste', 'sul']);
  assert.ok(LIMITE_DIRIGIVEL < MEIO_CHAO);
});

test('precisaResgate: ignora posicoes normais e aciona em queda ou fora do mapa', () => {
  assert.equal(precisaResgate(0, 0.5, 0), false);
  assert.equal(precisaResgate(180, 0.4, -180), false);

  assert.equal(precisaResgate(0, Y_RESGATE - 0.1, 0), true);
  assert.equal(precisaResgate(MEIO_CHAO + 10, 0.5, 0), true);
  assert.equal(precisaResgate(0, 0.5, -(MEIO_CHAO + 10)), true);
  assert.equal(precisaResgate(NaN, 0.5, 0), true);
  assert.equal(POSICAO_RESGATE.length, 3);
});

test('contratos Ground.jsx e Car.jsx: paredes invisiveis e rede de resgate integradas', () => {
  const ground = fs.readFileSync('src/components/Ground.jsx', 'utf8');
  const car = fs.readFileSync('src/components/Car.jsx', 'utf8');

  assert.match(ground, /PAREDES_LIMITE\.map\(/);
  assert.match(ground, /<CuboidCollider/);
  assert.match(car, /precisaResgate\(/);
  assert.match(car, /POSICAO_RESGATE/);
});
