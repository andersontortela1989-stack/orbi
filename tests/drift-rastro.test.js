import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  criarPoolMarcas,
  criarPoolFumaca,
  escalaMarcaPneu,
  escalaParticulaFumaca,
  pontoLocalParaMundo,
  alturaMarca,
} from '../src/visual/drift-rastro.js';
import { Y_MARCA_PNEU } from '../src/city/alturas.js';

test('pontoLocalParaMundo: projeta corretamente rodas traseiras com rotacao Y', () => {
  const reto = pontoLocalParaMundo(10, 20, 0, 1, -2);
  assert.ok(Math.abs(reto.x - 11) < 1e-6);
  assert.ok(Math.abs(reto.z - 18) < 1e-6);

  const virado = pontoLocalParaMundo(0, 0, Math.PI / 2, 1, -2);
  assert.ok(Math.abs(virado.x - -2) < 1e-6);
  assert.ok(Math.abs(virado.z - -1) < 1e-6);
});

test('pool de marcas de pneu: emite par durante drift, respeita distancia minima e dissipa', () => {
  const pool = criarPoolMarcas(12);

  pool.atualizar({
    dt: 0.016,
    emitir: true,
    carX: 0,
    carZ: 0,
    intensidade: 0.8,
  });
  assert.equal(pool.itens.filter((m) => m.ativa).length, 2);

  // Movimento menor que a distancia minima nao empilha marcas
  pool.atualizar({
    dt: 0.016,
    emitir: true,
    carX: 0.1,
    carZ: 0.1,
    intensidade: 0.8,
  });
  assert.equal(pool.itens.filter((m) => m.ativa).length, 2);

  // Movimento maior emite novo par
  pool.atualizar({
    dt: 0.016,
    emitir: true,
    carX: 0,
    carZ: 1.0,
    intensidade: 0.8,
  });
  assert.equal(pool.itens.filter((m) => m.ativa).length, 4);

  // Apos a vida util, todas somem
  pool.atualizar({ dt: 2.5, emitir: false });
  assert.equal(pool.itens.filter((m) => m.ativa).length, 0);
});

test('pool de fumaca: emite atras das rodas, sobe no espaco do mundo e respeita Modo Tranquilo', () => {
  const pool = criarPoolFumaca(16);

  pool.atualizar({
    dt: 0.05,
    emitir: true,
    carX: 5,
    chaoY: 0.2,
    carZ: 5,
    intensidade: 0.9,
  });
  const ativas = pool.itens.filter((f) => f.ativa);
  assert.equal(ativas.length, 2);

  const yInicial = ativas[0].y;
  pool.atualizar({ dt: 0.1, emitir: false });
  assert.ok(ativas[0].y > yInicial, 'fumaca deve subir suavemente no eixo Y');

  // Modo Tranquilo limpa imediatamente o rastro
  pool.atualizar({ dt: 0.016, emitir: true, tranquilo: true });
  assert.equal(pool.itens.filter((f) => f.ativa).length, 0);
});

test('curvas de escala de marca e fumaca dissipam suavemente ate zero', () => {
  assert.equal(escalaMarcaPneu(0, 1.8), 1);
  assert.ok(escalaMarcaPneu(1.5, 1.8) > 0 && escalaMarcaPneu(1.5, 1.8) < 1);
  assert.equal(escalaMarcaPneu(1.8, 1.8), 0);

  assert.equal(escalaParticulaFumaca(0, 0.7, 1.2), 0);
  assert.ok(escalaParticulaFumaca(0.25, 0.7, 1.2) > 0.8);
  assert.equal(escalaParticulaFumaca(0.7, 0.7, 1.2), 0);
});

test('contrato Car.jsx: monta instancedMesh de marcas e fumaca integrado a drift-rastro.js', () => {
  const car = fs.readFileSync('src/components/Car.jsx', 'utf8');
  assert.match(car, /from '\.\.\/visual\/drift-rastro\.js'/);
  assert.match(car, /<instancedMesh[\s\S]*ref=\{marcasRef\}/);
  assert.match(car, /<instancedMesh[\s\S]*ref=\{fumacaRef\}/);
  assert.match(car, /poolMarcas\.atualizar\(/);
  assert.match(car, /poolFumaca\.atualizar\(/);
  assert.match(car, /alturaMarca\(/);
});

test('alturaMarca: respeita piso Y_MARCA_PNEU e acompanha elevacao do carro', () => {
  assert.equal(alturaMarca(0, 1), Y_MARCA_PNEU);
  assert.equal(alturaMarca(0.5, 1), Y_MARCA_PNEU);
  assert.ok(Math.abs(alturaMarca(2.0, 1) - (1.5 + Y_MARCA_PNEU)) < 1e-9);
});

test('alturaMarca: equivale a formula anterior Math.max(0.055, y - h/2 + 0.055)', () => {
  const ys = [0, 0.3, 0.5, 0.9, 2.0];
  const hs = [0.8, 1, 1.2];
  for (const y of ys) {
    for (const h of hs) {
      const esperado = Math.max(0.055, y - h / 2 + 0.055);
      assert.ok(Math.abs(alturaMarca(y, h) - esperado) < 1e-9, `y=${y}, h=${h}`);
    }
  }
});
