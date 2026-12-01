import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ESTERCO_MAX,
  animacaoOrbiNoVolante,
  anguloRodasDianteiras,
  estadoLanternas,
  fatorEsterco,
  intensidadePropulsor,
  mostrarPoeiraCurva,
  suspensaoVisual,
} from '../src/visual/carro-dinamica.js';

test('Carro 2.0: esterço progressivo zera parado e facilita manobra em baixa velocidade', () => {
  assert.equal(fatorEsterco(0, 14), 0);
  const lento = fatorEsterco(3.5, 14);
  const rapido = fatorEsterco(14, 14);
  assert.ok(lento > 0.4 && lento < 0.8, 'baixa velocidade deve ser ágil para manobrar');
  assert.equal(rapido, 1);
});

test('Carro 2.0: rodas dianteiras esterçam conforme left/right e respeitam limite', () => {
  assert.equal(anguloRodasDianteiras({ left: true, right: false }), ESTERCO_MAX);
  assert.equal(anguloRodasDianteiras({ left: false, right: true }), -ESTERCO_MAX);
  assert.equal(anguloRodasDianteiras({ left: false, right: false }), 0);
});

test('Carro 2.0: suspensão visual responde a curva/freio e zera no Modo Tranquilo', () => {
  const normal = suspensaoVisual({
    vF: 10, vMax: 14, left: true, right: false, up: false, down: true, space: false, tranquilo: false,
  });
  assert.ok(Math.abs(normal.roll) > 0);
  assert.ok(normal.pitch > 0);

  const calmo = suspensaoVisual({
    vF: 10, vMax: 14, left: true, right: false, up: false, down: true, space: true, tranquilo: true,
  });
  assert.deepEqual(calmo, { roll: 0, pitch: 0 });
});

test('Carro 2.0: lanternas distinguem freio e ré', () => {
  const freando = estadoLanternas({ down: true, space: false, vF: 6, luzNoiteAtiva: false });
  assert.equal(freando.freio, true);
  assert.equal(freando.re, false);
  assert.ok(freando.emissiveFreio > 1);

  const dandoRe = estadoLanternas({ down: true, space: false, vF: -2, luzNoiteAtiva: false });
  assert.equal(dandoRe.re, true);
  assert.ok(dandoRe.emissiveRe > 1);
});

test('Carro Herói: mini-propulsores acendem ao acelerar e ficam discretos no Modo Tranquilo', () => {
  const acelerando = intensidadePropulsor({ up: true, vF: 6, tranquilo: false, luzNoiteAtiva: true });
  const parado = intensidadePropulsor({ up: false, vF: 0, tranquilo: false, luzNoiteAtiva: true });
  const calmo = intensidadePropulsor({ up: true, vF: 6, tranquilo: true, luzNoiteAtiva: true });
  assert.ok(acelerando > 1.2);
  assert.ok(acelerando > parado);
  assert.ok(calmo <= 0.3);
});

test('Carro Herói Three.js: Órbi vira cabeça na curva, balança antena e poeira respeita Modo Tranquilo', () => {
  const virando = animacaoOrbiNoVolante({
    left: true, right: false, up: true, vF: 10, vMax: 14, tempo: 1.2, tranquilo: false,
  });
  assert.ok(virando.cabecaYaw > 0);
  assert.ok(virando.antenaPitch > 0);

  const tranquilo = animacaoOrbiNoVolante({
    left: true, right: false, up: true, vF: 10, vMax: 14, tempo: 1.2, tranquilo: true,
  });
  assert.deepEqual(tranquilo, { cabecaYaw: 0, antenaPitch: 0 });

  assert.equal(mostrarPoeiraCurva({ left: true, right: false, space: false, vF: 9, tranquilo: false }), true);
  assert.equal(mostrarPoeiraCurva({ left: true, right: false, space: true, vF: 9, tranquilo: true }), false);
});

test('Carro Herói: silhueta usa ORDEM_SILHUETA nos meshes e carro propaga ORDEM_CARRO com clearcoat', () => {
  const src = fs.readFileSync('src/components/Car.jsx', 'utf8');
  assert.ok(src.includes('renderOrder={ORDEM_SILHUETA}'));
  assert.ok(src.includes('renderOrder={ORDEM_SILHUETA + 1}'));
  assert.ok(src.includes('obj.renderOrder = ORDEM_CARRO'));
  assert.ok(src.includes('meshPhysicalMaterial'));
  assert.ok(src.includes('clearcoat'));
  assert.ok(src.includes('ExtrudeGeometry'));
});
