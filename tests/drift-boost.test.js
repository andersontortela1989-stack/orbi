import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  BOOST_BONUS_VEL,
  BOOST_CARGA_MIN_S,
  BOOST_DURACAO_S,
  estadoBoostDrift,
  intensidadePropulsor,
} from '../src/visual/carro-dinamica.js';

test('estadoBoostDrift: carrega durante drift sustentado e dispara embalo ao soltar', () => {
  let carga = 0;
  let boostRestante = 0;
  let ultimo = null;

  // Simula 0.8s de drift em curva (acima de BOOST_CARGA_MIN_S)
  for (let i = 0; i < 48; i++) {
    ultimo = estadoBoostDrift({
      driftAtivo: true,
      intensidadeDrift: 0.75,
      vF: 10,
      cargaAnterior: carga,
      boostRestanteAnterior: boostRestante,
      dt: 1 / 60,
    });
    carga = ultimo.carga;
    boostRestante = ultimo.boostRestante;
  }

  assert.equal(ultimo.pronto, true);
  assert.equal(ultimo.disparou, false);

  // Solta o drift -> dispara o mini-embalo
  const disparo = estadoBoostDrift({
    driftAtivo: false,
    intensidadeDrift: 0,
    vF: 10,
    cargaAnterior: carga,
    boostRestanteAnterior: boostRestante,
    dt: 1 / 60,
  });

  assert.equal(disparo.disparou, true);
  assert.equal(disparo.boostRestante, BOOST_DURACAO_S);
  assert.equal(disparo.intensidadeBoost, 1);
  assert.ok(Math.abs(disparo.fatorVelocidade - (1 + BOOST_BONUS_VEL)) < 1e-6);

  // Decai suavemente ate voltar a 1
  let restante = disparo.boostRestante;
  for (let i = 0; i < 45; i++) {
    const passo = estadoBoostDrift({
      driftAtivo: false,
      intensidadeDrift: 0,
      vF: 14,
      cargaAnterior: 0,
      boostRestanteAnterior: restante,
      dt: 1 / 60,
    });
    restante = passo.boostRestante;
  }
  assert.equal(restante, 0);
});

test('estadoBoostDrift: toque curto nao dispara embalo e decai a carga', () => {
  const curto = estadoBoostDrift({
    driftAtivo: true,
    intensidadeDrift: 0.6,
    vF: 10,
    cargaAnterior: 0.2,
    boostRestanteAnterior: 0,
    dt: 1 / 60,
  });
  assert.equal(curto.pronto, false);

  const soltou = estadoBoostDrift({
    driftAtivo: false,
    intensidadeDrift: 0,
    vF: 10,
    cargaAnterior: curto.carga,
    boostRestanteAnterior: 0,
    dt: 0.05,
  });
  assert.equal(soltou.disparou, false);
  assert.ok(soltou.carga < curto.carga);
});

test('estadoBoostDrift: Modo Tranquilo desliga carga e embalo', () => {
  const res = estadoBoostDrift({
    driftAtivo: true,
    intensidadeDrift: 1,
    vF: 12,
    cargaAnterior: BOOST_CARGA_MIN_S,
    boostRestanteAnterior: 0.5,
    dt: 1 / 60,
    tranquilo: true,
  });
  assert.equal(res.carga, 0);
  assert.equal(res.pronto, false);
  assert.equal(res.boostRestante, 0);
  assert.equal(res.disparou, false);
  assert.equal(res.fatorVelocidade, 1);
});

test('intensidadePropulsor: destaca drift carregado e embalo, respeitando Modo Tranquilo', () => {
  const normal = intensidadePropulsor({ up: true, vF: 8, tranquilo: false, luzNoiteAtiva: false });
  const pronto = intensidadePropulsor({ up: true, vF: 8, tranquilo: false, luzNoiteAtiva: false, driftPronto: true });
  const boost = intensidadePropulsor({ up: true, vF: 15, tranquilo: false, luzNoiteAtiva: false, intensidadeBoost: 1 });
  const calmo = intensidadePropulsor({ up: true, vF: 15, tranquilo: true, luzNoiteAtiva: false, intensidadeBoost: 1 });

  assert.ok(pronto > normal);
  assert.ok(boost > pronto);
  assert.equal(calmo, 0.1);
});

test('contrato Car.jsx e sons.js: mini-embalo integrado com audio suave', () => {
  const car = fs.readFileSync('src/components/Car.jsx', 'utf8');
  const sons = fs.readFileSync('src/audio/sons.js', 'utf8');

  assert.match(car, /estadoBoostDrift\(/);
  assert.match(car, /somBoostDrift\(\)/);
  assert.match(sons, /export function somBoostDrift\(/);
});
