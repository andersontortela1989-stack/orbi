import { test } from 'node:test';
import assert from 'node:assert/strict';
import { criarEsperaDaFala } from '../src/adventure/espera-fala.js';

function criarRelogioFalso() {
  let proximoId = 1;
  let agora = 0;
  const timers = [];
  return {
    get agora() {
      return agora;
    },
    setTimeout(fn, ms) {
      const id = proximoId++;
      timers.push({ id, at: agora + ms, fn, cancelado: false });
      return id;
    },
    clearTimeout(id) {
      const t = timers.find((item) => item.id === id);
      if (t) t.cancelado = true;
    },
    avancar(ms) {
      const alvo = agora + ms;
      while (true) {
        const proximo = timers
          .filter((t) => !t.cancelado && t.at <= alvo)
          .sort((a, b) => a.at - b.at)[0];
        if (!proximo) break;
        agora = proximo.at;
        proximo.cancelado = true;
        proximo.fn();
      }
      agora = alvo;
    },
  };
}

test('Correção corte fala: aguarda posFalaMs após fim_da_fala quando minimoMs já passou', () => {
  const relogio = criarRelogioFalso();
  let avancouEm = null;

  const espera = criarEsperaDaFala({
    minimoMs: 1000,
    limiteMs: 9000,
    posFalaMs: 250,
    aoAvancar: () => {
      avancouEm = relogio.agora;
    },
    relogio,
  });

  relogio.avancar(1500);
  espera.falaTerminou('fim_da_fala');
  assert.equal(avancouEm, null, 'não deve fechar no mesmo instante do onEnd');

  relogio.avancar(200);
  assert.equal(avancouEm, null, 'ainda dentro da folga posFalaMs');

  relogio.avancar(100);
  assert.equal(avancouEm, 1750, 'deve avançar após posFalaMs');
});

test('Correção corte fala: cancelar limpa também o timer de posFalaMs', () => {
  const relogio = criarRelogioFalso();
  let chamou = false;

  const espera = criarEsperaDaFala({
    minimoMs: 500,
    limiteMs: 9000,
    posFalaMs: 250,
    aoAvancar: () => {
      chamou = true;
    },
    relogio,
  });

  relogio.avancar(600);
  espera.falaTerminou('fim_da_fala');
  espera.cancelar();
  relogio.avancar(500);
  assert.equal(chamou, false);
});
