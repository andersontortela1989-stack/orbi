import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { PERIODO_GRACA_WEBGL_MS, instalarProtecaoWebGL } from '../src/visual/contexto-webgl.js';

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8');

test('instalarProtecaoWebGL: chama preventDefault, dispara uma vez apos prazo padrao e remove ouvintes na limpeza', (t) => {
  t.mock.timers.enable({ apis: ['setTimeout'] });
  const ouvintes = new Map();
  const alvo = {
    addEventListener: (tipo, fn) => ouvintes.set(tipo, fn),
    removeEventListener: (tipo, fn) => {
      if (ouvintes.get(tipo) === fn) ouvintes.delete(tipo);
    },
  };

  const recebidos = [];
  const limpar = instalarProtecaoWebGL(alvo, (ev) => {
    recebidos.push(ev);
  });

  assert.equal(typeof ouvintes.get('webglcontextlost'), 'function');
  assert.equal(typeof ouvintes.get('webglcontextrestored'), 'function');

  let prevenidos = 0;
  const evento = { preventDefault: () => (prevenidos += 1) };
  ouvintes.get('webglcontextlost')(evento);
  ouvintes.get('webglcontextlost')(evento);

  assert.equal(prevenidos, 2);
  t.mock.timers.tick(PERIODO_GRACA_WEBGL_MS - 1);
  assert.equal(recebidos.length, 0, 'nao dispara antes do periodo de graca');

  t.mock.timers.tick(1);
  assert.equal(recebidos.length, 1, 'aciona aoPerder no maximo uma vez');
  assert.equal(recebidos[0], evento);

  limpar();
  assert.equal(ouvintes.has('webglcontextlost'), false);
  assert.equal(ouvintes.has('webglcontextrestored'), false);
});

test('instalarProtecaoWebGL: ignora alvo invalido sem erro', () => {
  const limparNull = instalarProtecaoWebGL(null, () => {});
  const limparVazio = instalarProtecaoWebGL({}, () => {});
  assert.doesNotThrow(() => limparNull());
  assert.doesNotThrow(() => limparVazio());
});

test('contrato GameExperience.jsx: conecta protecao WebGL ao Canvas e fica fora do pacote inicial', () => {
  const jogo = ler('src/GameExperience.jsx');
  assert.match(jogo, /instalarProtecaoWebGL\(gl\?\.domElement,/);
  assert.match(jogo, /onCreated=\{\(\{ gl \}\) =>/);
  assert.match(jogo, /if \(contextoPerdido\) \{\s*throw new Error\('webglcontextlost'\);/);
  assert.match(jogo, /limparWebglRef\.current\?\.\(\);/);

  assert.ok(!ler('src/App.jsx').includes('contexto-webgl'));
  assert.ok(!ler('src/main.jsx').includes('contexto-webgl'));
});

function criarEmissor() {
  const ouvintes = new Map();
  return {
    ouvintes,
    addEventListener(tipo, fn) {
      if (!ouvintes.has(tipo)) ouvintes.set(tipo, new Set());
      ouvintes.get(tipo).add(fn);
    },
    removeEventListener(tipo, fn) {
      ouvintes.get(tipo)?.delete(fn);
    },
    disparar(tipo, evento = {}) {
      for (const fn of [...(ouvintes.get(tipo) ?? [])]) {
        fn(evento);
      }
    },
  };
}

function criarDocumentoFalso(estadoInicial = 'visible') {
  const emissor = criarEmissor();
  return {
    ...emissor,
    visibilityState: estadoInicial,
    definirVisibilidade(novoEstado) {
      this.visibilityState = novoEstado;
      this.disparar('visibilitychange');
    },
  };
}

function criarRelogioFalso() {
  let agora = 0;
  let proximoId = 1;
  const tarefas = new Map();

  return {
    setTimeout(fn, ms) {
      const id = proximoId++;
      tarefas.set(id, { fn, quando: agora + ms });
      return id;
    },
    clearTimeout(id) {
      tarefas.delete(id);
    },
    avancar(ms) {
      agora += ms;
      while (true) {
        const prontas = [...tarefas.entries()]
          .filter(([, t]) => t.quando <= agora)
          .sort((a, b) => a[1].quando - b[1].quando);
        if (prontas.length === 0) break;
        const [id, tarefa] = prontas[0];
        tarefas.delete(id);
        tarefa.fn();
      }
    },
    get pendentes() {
      return tarefas.size;
    },
  };
}

function criarEventoPerda() {
  let prevenido = 0;
  return {
    preventDefault() {
      prevenido += 1;
    },
    get prevenido() {
      return prevenido;
    },
  };
}

test('instalarProtecaoWebGL: restaurou dentro do prazo nao dispara aoPerder', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('visible');
  let chamadas = 0;

  const limpar = instalarProtecaoWebGL(alvo, () => { chamadas += 1; }, {
    relogio,
    documento,
  });

  alvo.disparar('webglcontextlost', criarEventoPerda());
  relogio.avancar(1500);
  alvo.disparar('webglcontextrestored');
  relogio.avancar(5000);

  assert.equal(chamadas, 0);
  assert.equal(relogio.pendentes, 0);
  limpar();
});

test('instalarProtecaoWebGL: prazo vencido dispara uma vez e restauracao tardia nao altera', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('visible');
  const recebidos = [];

  const limpar = instalarProtecaoWebGL(alvo, (ev) => recebidos.push(ev), {
    relogio,
    documento,
  });

  const evento = criarEventoPerda();
  alvo.disparar('webglcontextlost', evento);
  relogio.avancar(2999);
  assert.equal(recebidos.length, 0);

  relogio.avancar(1);
  assert.equal(recebidos.length, 1);
  assert.equal(recebidos[0], evento);

  alvo.disparar('webglcontextrestored');
  relogio.avancar(5000);
  assert.equal(recebidos.length, 1);
  limpar();
});

test('instalarProtecaoWebGL: perda dupla dispara uma vez e chama preventDefault em toda perda', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('visible');
  let chamadas = 0;

  const limpar = instalarProtecaoWebGL(alvo, () => { chamadas += 1; }, {
    relogio,
    documento,
  });

  const ev1 = criarEventoPerda();
  const ev2 = criarEventoPerda();
  const ev3 = criarEventoPerda();

  alvo.disparar('webglcontextlost', ev1);
  relogio.avancar(1000);
  alvo.disparar('webglcontextlost', ev2);
  relogio.avancar(2000);

  assert.equal(chamadas, 1);
  assert.equal(ev1.prevenido, 1);
  assert.equal(ev2.prevenido, 1);

  alvo.disparar('webglcontextlost', ev3);
  relogio.avancar(5000);
  assert.equal(chamadas, 1);
  assert.equal(ev3.prevenido, 1);
  limpar();
});

test('instalarProtecaoWebGL: perdeu, restaurou e perdeu de novo abre novo prazo e dispara no segundo ciclo', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('visible');
  const recebidos = [];

  const limpar = instalarProtecaoWebGL(alvo, (ev) => recebidos.push(ev), {
    relogio,
    documento,
  });

  const ev1 = criarEventoPerda();
  alvo.disparar('webglcontextlost', ev1);
  relogio.avancar(2000);
  alvo.disparar('webglcontextrestored');
  relogio.avancar(4000);
  assert.equal(recebidos.length, 0);

  const ev2 = criarEventoPerda();
  alvo.disparar('webglcontextlost', ev2);
  relogio.avancar(2999);
  assert.equal(recebidos.length, 0);

  relogio.avancar(1);
  assert.equal(recebidos.length, 1);
  assert.equal(recebidos[0], ev2);
  assert.equal(ev1.prevenido, 1);
  assert.equal(ev2.prevenido, 1);
  limpar();
});

test('instalarProtecaoWebGL: aba oculta durante o prazo cancela contagem e reinicia prazo cheio ao voltar', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('visible');
  let chamadas = 0;

  const limpar = instalarProtecaoWebGL(alvo, () => { chamadas += 1; }, {
    relogio,
    documento,
  });

  alvo.disparar('webglcontextlost', criarEventoPerda());
  relogio.avancar(2000);
  documento.definirVisibilidade('hidden');
  assert.equal(relogio.pendentes, 0);

  relogio.avancar(10000);
  assert.equal(chamadas, 0);

  documento.definirVisibilidade('visible');
  relogio.avancar(2999);
  assert.equal(chamadas, 0);

  relogio.avancar(1);
  assert.equal(chamadas, 1);
  limpar();
});

test('instalarProtecaoWebGL: perda com pagina ja oculta so inicia contagem ao ficar visivel', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('hidden');
  let chamadas = 0;

  const limpar = instalarProtecaoWebGL(alvo, () => { chamadas += 1; }, {
    relogio,
    documento,
  });

  const ev = criarEventoPerda();
  alvo.disparar('webglcontextlost', ev);
  assert.equal(ev.prevenido, 1);
  assert.equal(relogio.pendentes, 0);

  relogio.avancar(10000);
  assert.equal(chamadas, 0);

  documento.definirVisibilidade('visible');
  relogio.avancar(3000);
  assert.equal(chamadas, 1);
  limpar();
});

test('instalarProtecaoWebGL: periodoGracaMs invalido cai no padrao de 3000 ms', () => {
  for (const invalido of [Number.NaN, -100, Number.POSITIVE_INFINITY]) {
    const alvo = criarEmissor();
    const relogio = criarRelogioFalso();
    const documento = criarDocumentoFalso('visible');
    let chamadas = 0;

    const limpar = instalarProtecaoWebGL(alvo, () => { chamadas += 1; }, {
      periodoGracaMs: invalido,
      relogio,
      documento,
    });

    alvo.disparar('webglcontextlost', criarEventoPerda());
    relogio.avancar(PERIODO_GRACA_WEBGL_MS - 1);
    assert.equal(chamadas, 0);

    relogio.avancar(1);
    assert.equal(chamadas, 1);
    limpar();
  }
});

test('instalarProtecaoWebGL: limpeza cancela timer, remove todos os ouvintes e ignora alvo sem removeEventListener', () => {
  const alvo = criarEmissor();
  const relogio = criarRelogioFalso();
  const documento = criarDocumentoFalso('visible');
  let chamadas = 0;

  const limpar = instalarProtecaoWebGL(alvo, () => { chamadas += 1; }, {
    relogio,
    documento,
  });

  alvo.disparar('webglcontextlost', criarEventoPerda());
  assert.equal(relogio.pendentes, 1);

  limpar();
  assert.equal(relogio.pendentes, 0);
  assert.equal(alvo.ouvintes.get('webglcontextlost')?.size ?? 0, 0);
  assert.equal(alvo.ouvintes.get('webglcontextrestored')?.size ?? 0, 0);
  assert.equal(documento.ouvintes.get('visibilitychange')?.size ?? 0, 0);

  relogio.avancar(5000);
  alvo.disparar('webglcontextlost', criarEventoPerda());
  documento.definirVisibilidade('hidden');
  documento.definirVisibilidade('visible');
  relogio.avancar(5000);
  assert.equal(chamadas, 0);

  let registrou = false;
  const alvoSemRemove = { addEventListener: () => { registrou = true; } };
  const limparMinimo = instalarProtecaoWebGL(alvoSemRemove, () => {}, { relogio, documento });
  assert.equal(registrou, false);
  assert.doesNotThrow(() => limparMinimo());
});
