import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BOOST_CARGA_MIN_S,
  COR_PROPULSOR_NORMAL,
  COR_PROPULSOR_PRONTO,
  sinalPropulsorBoost,
} from '../src/visual/carro-dinamica.js';

test('sinalPropulsorBoost: fica apagado em repouso e cresce azul durante a carga', () => {
  const repouso = sinalPropulsorBoost({ carga: 0, pronto: false, intensidadeBoost: 0 });
  assert.equal(repouso.opacidadeHalo, 0);
  assert.equal(repouso.cor, COR_PROPULSOR_NORMAL);

  const meio = sinalPropulsorBoost({
    carga: BOOST_CARGA_MIN_S * 0.5,
    pronto: false,
    intensidadeBoost: 0,
  });
  assert.equal(meio.cor, COR_PROPULSOR_NORMAL);
  assert.ok(meio.opacidadeHalo > 0.1 && meio.opacidadeHalo < 0.4);
});

test('sinalPropulsorBoost: vira dourado-sol quando pronto e destaca durante o embalo', () => {
  const pronto = sinalPropulsorBoost({
    carga: BOOST_CARGA_MIN_S,
    pronto: true,
    intensidadeBoost: 0,
  });
  assert.equal(pronto.cor, COR_PROPULSOR_PRONTO);
  assert.ok(pronto.opacidadeHalo >= 0.5);
  assert.ok(pronto.escalaHalo > 1);

  const ativo = sinalPropulsorBoost({
    carga: 0,
    pronto: false,
    intensidadeBoost: 1,
  });
  assert.equal(ativo.cor, COR_PROPULSOR_PRONTO);
  assert.ok(ativo.opacidadeHalo > pronto.opacidadeHalo);
  assert.ok(ativo.escalaHalo > pronto.escalaHalo);
});

test('sinalPropulsorBoost: Modo Tranquilo mantem halo sempre desligado', () => {
  const calmo = sinalPropulsorBoost({
    carga: BOOST_CARGA_MIN_S,
    pronto: true,
    intensidadeBoost: 1,
    tranquilo: true,
  });
  assert.equal(calmo.opacidadeHalo, 0);
  assert.equal(calmo.cor, COR_PROPULSOR_NORMAL);
});

test('contrato Car.jsx: integra sinalPropulsorBoost e haloPropRefs nos propulsores', () => {
  const car = fs.readFileSync('src/components/Car.jsx', 'utf8');
  assert.match(car, /sinalPropulsorBoost\(/);
  assert.match(car, /haloPropRefs/);
});
