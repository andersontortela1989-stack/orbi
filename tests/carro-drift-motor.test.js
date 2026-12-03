import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DRIFT_VEL_MIN,
  DRIFT_ANGULO_MAX,
  estadoDriftCarro,
  parametrosMotorSuave,
} from '../src/visual/carro-dinamica.js';

test('estadoDriftCarro: velocidade abaixo do mínimo nunca ativa drift', () => {
  const res = estadoDriftCarro({
    vF: DRIFT_VEL_MIN - 0.5,
    vMax: 16,
    left: true,
    space: true,
    driftAnterior: 0,
    dt: 0.016,
  });
  assert.equal(res.ativo, false);
  assert.equal(res.intensidade, 0);
  assert.equal(res.fatorAderencia, 1);
  assert.equal(res.emitirPoeira, false);
});

test('estadoDriftCarro: ativa drift controlado em curva com space e realinha ao soltar', () => {
  let estado = { driftAtual: 0 };
  for (let i = 0; i < 20; i++) {
    estado = estadoDriftCarro({
      vF: 12,
      vMax: 16,
      left: true,
      space: true,
      driftAnterior: estado.driftAtual,
      dt: 0.016,
    });
  }
  assert.equal(estado.ativo, true);
  assert.ok(estado.intensidade > 0.4);
  assert.ok(estado.anguloVisual > 0 && estado.anguloVisual <= DRIFT_ANGULO_MAX);
  assert.ok(estado.fatorAderencia >= 0.58 && estado.fatorAderencia < 1);
  assert.equal(estado.emitirPoeira, true);

  const pico = estado.intensidade;
  for (let i = 0; i < 40; i++) {
    estado = estadoDriftCarro({
      vF: 12,
      vMax: 16,
      left: false,
      space: false,
      driftAnterior: estado.driftAtual,
      dt: 0.016,
    });
  }
  assert.ok(estado.intensidade < pico);
  assert.equal(estado.ativo, false);
});

test('estadoDriftCarro: Modo Tranquilo desliga completamente o drift', () => {
  const res = estadoDriftCarro({
    vF: 14,
    vMax: 16,
    right: true,
    space: true,
    driftAnterior: 0.8,
    dt: 0.016,
    tranquilo: true,
  });
  assert.equal(res.ativo, false);
  assert.equal(res.intensidade, 0);
  assert.equal(res.anguloVisual, 0);
  assert.equal(res.fatorAderencia, 1);
  assert.equal(res.emitirPoeira, false);
});

test('estadoDriftCarro: entradas extremas ou NaN sempre retornam números finitos e limitados', () => {
  const res = estadoDriftCarro({
    vF: Number.NaN,
    vMax: 0,
    left: true,
    space: true,
    driftAnterior: Number.POSITIVE_INFINITY,
    dt: 10,
  });
  for (const val of [res.intensidade, res.driftAtual, res.anguloVisual, res.fatorAderencia]) {
    assert.equal(Number.isFinite(val), true);
  }
  assert.ok(res.fatorAderencia >= 0.58 && res.fatorAderencia <= 1);
});

test('parametrosMotorSuave: fica silencioso parado, pausado ou com som desligado', () => {
  assert.equal(parametrosMotorSuave({ vF: 0, acelerando: false }).ativo, false);
  assert.equal(parametrosMotorSuave({ vF: 10, somLigado: false }).ganho, 0);
  assert.equal(parametrosMotorSuave({ vF: 10, pausado: true }).ganho, 0);
});

test('parametrosMotorSuave: sobe com velocidade/drift, suaviza no Modo Tranquilo e faz ducking na fala', () => {
  const baixo = parametrosMotorSuave({ vF: 3, vMax: 16, acelerando: true });
  const alto = parametrosMotorSuave({ vF: 14, vMax: 16, acelerando: true, intensidadeDrift: 0.7 });
  const tranquilo = parametrosMotorSuave({ vF: 14, vMax: 16, acelerando: true, tranquilo: true });
  const falando = parametrosMotorSuave({ vF: 14, vMax: 16, acelerando: true, falando: true });

  assert.equal(baixo.ativo, true);
  assert.ok(alto.frequenciaHz > baixo.frequenciaHz);
  assert.ok(alto.ganho > baixo.ganho);
  assert.ok(tranquilo.ganho < alto.ganho);
  assert.ok(tranquilo.filtroHz <= 300);
  assert.ok(falando.ganho < tranquilo.ganho);
});
