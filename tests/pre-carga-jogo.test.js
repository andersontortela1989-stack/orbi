import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  agendarPreCarregarJogo,
  podePreCarregarEmSegundoPlano,
} from '../src/perf/pre-carga-jogo.js';

test('podePreCarregarEmSegundoPlano: bloqueia saveData e redes 2g/slow-2g', () => {
  assert.equal(podePreCarregarEmSegundoPlano(null), true);
  assert.equal(podePreCarregarEmSegundoPlano({ connection: { effectiveType: '4g' } }), true);
  assert.equal(podePreCarregarEmSegundoPlano({ connection: { saveData: true, effectiveType: '4g' } }), false);
  assert.equal(podePreCarregarEmSegundoPlano({ connection: { effectiveType: '2g' } }), false);
  assert.equal(podePreCarregarEmSegundoPlano({ connection: { effectiveType: 'slow-2g' } }), false);
});

test('agendarPreCarregarJogo: dispara apos atraso e respeita cancelamento', () => {
  let chamadas = 0;
  let callbackAgendado = null;
  const agendadorFake = (fn) => {
    callbackAgendado = fn;
    return () => {
      callbackAgendado = null;
    };
  };

  const cancelar = agendarPreCarregarJogo(() => {
    chamadas += 1;
  }, { atrasoMs: 100, agendador: agendadorFake });

  assert.equal(typeof callbackAgendado, 'function');
  callbackAgendado();
  assert.equal(chamadas, 1);

  const cancelar2 = agendarPreCarregarJogo(() => {
    chamadas += 1;
  }, { atrasoMs: 100, agendador: agendadorFake });
  cancelar2();
  if (callbackAgendado) callbackAgendado();
  assert.equal(chamadas, 1);
  cancelar();
});

test('contrato StartScreen.jsx: agenda pre-carga do jogo', () => {
  const src = fs.readFileSync('src/components/StartScreen.jsx', 'utf8');
  assert.match(src, /agendarPreCarregarJogo/);
});

test('agendarPreCarregarJogo: engole rejeicao de Promise e erro sincrono na pre-carga', async () => {
  const naoTratadas = [];
  const ouvinte = (motivo) => naoTratadas.push(motivo);
  process.on('unhandledRejection', ouvinte);
  try {
    let dispararRejeicao = null;
    agendarPreCarregarJogo(() => Promise.reject(new Error('offline')), {
      agendador: (fn) => {
        dispararRejeicao = fn;
        return () => {};
      },
    });
    dispararRejeicao();
    await new Promise((resolve) => setImmediate(resolve));
    assert.equal(naoTratadas.length, 0);

    let dispararSincrono = null;
    agendarPreCarregarJogo(() => {
      throw new Error('falha sincrona');
    }, {
      agendador: (fn) => {
        dispararSincrono = fn;
        return () => {};
      },
    });
    assert.doesNotThrow(() => dispararSincrono());
  } finally {
    process.off('unhandledRejection', ouvinte);
  }
});

test('contrato App.jsx: pre-carga usa wrapper com catch sem esconder falha do lazy', () => {
  const app = fs.readFileSync('src/App.jsx', 'utf8');
  assert.match(app, /const GameExperience = lazy\(carregarExperiencia\);/);
  assert.match(app, /const preCarregarExperiencia = \(\) => carregarExperiencia\(\)\.catch\(/);
  assert.match(app, /onPrepararJogo=\{preCarregarExperiencia\}/);
  assert.match(app, /preCarregarExperiencia\(\);/);
});
