import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { celebrarChegadaAposFala } from '../src/missions/visita-livre.js';

function criarRelogioFalso() {
  let agora = 0;
  let proximoId = 1;
  const timers = new Map();
  return {
    relogio: {
      setTimeout(fn, ms) {
        const id = proximoId++;
        timers.set(id, { fn, quando: agora + ms });
        return id;
      },
      clearTimeout(id) {
        timers.delete(id);
      },
    },
    avancar(ms) {
      const alvo = agora + ms;
      while (true) {
        let proximo = null;
        for (const [id, t] of timers.entries()) {
          if (t.quando <= alvo && (!proximo || t.quando < proximo.quando)) {
            proximo = { id, ...t };
          }
        }
        if (!proximo) break;
        agora = proximo.quando;
        timers.delete(proximo.id);
        proximo.fn();
      }
      agora = alvo;
    },
  };
}

test('celebrarChegadaAposFala: frase longa nao e cortada aos 2200ms e so avanca apos onEnd + respiro', () => {
  const { relogio, avancar } = criarRelogioFalso();
  let onEndCapturado = null;
  let concluiu = 0;

  celebrarChegadaAposFala({
    texto: 'Olha o estadio! Que gramado gigante!',
    falar: (_texto, opts) => {
      assert.equal(opts.interrupt, true);
      onEndCapturado = opts.onEnd;
      return true;
    },
    aoConcluir: () => {
      concluiu += 1;
    },
    minimoMs: 2200,
    limiteMs: 9000,
    posFalaMs: 250,
    relogio,
  });

  avancar(3500);
  assert.equal(concluiu, 0, 'nao pode abrir painel enquanto a fala de chegada ainda toca');

  onEndCapturado({ type: 'end' });
  avancar(200);
  assert.equal(concluiu, 0, 'deve respeitar o pequeno respiro pos-fala');

  avancar(50);
  assert.equal(concluiu, 1, 'deve avancar logo apos o fim da fala + respiro');
});

test('celebrarChegadaAposFala: frase curta respeita minimoMs + respiro antes de abrir o painel', () => {
  const { relogio, avancar } = criarRelogioFalso();
  let onEndCapturado = null;
  let concluiu = 0;

  celebrarChegadaAposFala({
    texto: 'Chegamos!',
    falar: (_texto, opts) => {
      onEndCapturado = opts.onEnd;
      return true;
    },
    aoConcluir: () => {
      concluiu += 1;
    },
    minimoMs: 2200,
    limiteMs: 9000,
    posFalaMs: 250,
    relogio,
  });

  avancar(800);
  onEndCapturado({ type: 'end' });
  avancar(1399);
  assert.equal(concluiu, 0);

  avancar(250);
  assert.equal(concluiu, 0);

  avancar(1);
  assert.equal(concluiu, 1);
});

test('celebrarChegadaAposFala: sem voz (falar retorna false) avanca no minimoMs sem travar', () => {
  const { relogio, avancar } = criarRelogioFalso();
  let concluiu = 0;

  celebrarChegadaAposFala({
    texto: 'Chegamos no zoo!',
    falar: () => false,
    aoConcluir: () => {
      concluiu += 1;
    },
    minimoMs: 2200,
    limiteMs: 9000,
    posFalaMs: 250,
    relogio,
  });

  avancar(2199);
  assert.equal(concluiu, 0);
  avancar(1);
  assert.equal(concluiu, 1);
});

test('celebrarChegadaAposFala: teto limiteMs garante avanco mesmo se o browser nao disparar onEnd', () => {
  const { relogio, avancar } = criarRelogioFalso();
  let concluiu = 0;

  celebrarChegadaAposFala({
    texto: 'Frase sem onEnd',
    falar: () => true,
    aoConcluir: () => {
      concluiu += 1;
    },
    minimoMs: 2200,
    limiteMs: 9000,
    posFalaMs: 250,
    relogio,
  });

  avancar(8999);
  assert.equal(concluiu, 0);
  avancar(1);
  assert.equal(concluiu, 1);
});

test('contrato MissionController.jsx: celebracao de chegada usa celebrarChegadaAposFala', () => {
  const src = fs.readFileSync('src/components/MissionController.jsx', 'utf8');
  assert.match(
    src,
    /import\s*\{[^}]*celebrarChegadaAposFala[^}]*\}\s*from\s*['"]\.\.\/missions\/visita-livre\.js['"]/
  );
  assert.match(src, /celebrarChegadaAposFala\s*\(/);
  assert.match(src, /esperaCelebracao\.current\?\.cancelar\(\)/);
});
