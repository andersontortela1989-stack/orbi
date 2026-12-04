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
import * as THREE from 'three';
import { TODOS_PREDIOS } from '../src/city/bairros.js';
import { CAMINHOS, LARGURA_RUA_BORDA, TENSAO_RUA } from '../src/city/ruas.js';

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

test('Ground.jsx: extensao visual do terreno fica fora do RigidBody preservando colisor 400x400', () => {
  const ground = fs.readFileSync('src/components/Ground.jsx', 'utf8');
  assert.match(ground, /<boxGeometry args=\{\[SIZE, THICKNESS, SIZE\]\} \/>/);
  assert.match(ground, /const EXTENSAO_VISUAL = 720;/);
  assert.match(ground, /<planeGeometry args=\{\[EXTENSAO_VISUAL, EXTENSAO_VISUAL\]\} \/>/);
  const fimRigidChao = ground.indexOf('</RigidBody>');
  const posPlane = ground.indexOf('<planeGeometry');
  assert.ok(fimRigidChao > 0 && posPlane > fimRigidChao, 'extensao visual deve ficar fora do RigidBody do chao');
});

test('TODOS_PREDIOS: centro e planta de todos os predios ficam dentro de +-LIMITE_DIRIGIVEL', () => {
  assert.ok(TODOS_PREDIOS.length > 0);
  for (const predio of TODOS_PREDIOS) {
    const [x, z] = predio.pos;
    const [largura, , profundidade] = predio.size;
    assert.ok(Number.isFinite(x) && Number.isFinite(z), `${predio.slug}: pos invalida`);
    assert.ok(
      Math.abs(x) <= LIMITE_DIRIGIVEL && Math.abs(z) <= LIMITE_DIRIGIVEL,
      `${predio.slug} (${predio.bairro}) centro fora do limite: [${x}, ${z}]`
    );
    assert.ok(
      Math.abs(x) + largura / 2 <= LIMITE_DIRIGIVEL && Math.abs(z) + profundidade / 2 <= LIMITE_DIRIGIVEL,
      `${predio.slug} (${predio.bairro}) planta fora do limite: pos=[${x}, ${z}], size=[${largura}, ${profundidade}]`
    );
  }
});

test('CAMINHOS: pontos de controle e amostras da curva ficam dentro de +-LIMITE_DIRIGIVEL', () => {
  assert.ok(CAMINHOS.length > 0);
  const meiaBorda = LARGURA_RUA_BORDA / 2;
  CAMINHOS.forEach((caminho, idx) => {
    assert.ok(caminho.length >= 2, `caminho ${idx} sem pontos suficientes`);
    for (const [x, z] of caminho) {
      assert.ok(
        Math.abs(x) <= LIMITE_DIRIGIVEL && Math.abs(z) <= LIMITE_DIRIGIVEL,
        `caminho ${idx} ponto fora do limite: [${x}, ${z}]`
      );
    }
    const curva = new THREE.CatmullRomCurve3(
      caminho.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'catmullrom',
      TENSAO_RUA
    );
    const passos = Math.max(72, Math.ceil(curva.getLength() * 2.2));
    const amostras = curva.getSpacedPoints(passos);
    for (const p of amostras) {
      assert.ok(
        Math.abs(p.x) + meiaBorda <= LIMITE_DIRIGIVEL && Math.abs(p.z) + meiaBorda <= LIMITE_DIRIGIVEL,
        `caminho ${idx} amostra fora do limite: [${p.x.toFixed(2)}, ${p.z.toFixed(2)}]`
      );
    }
  });
});
