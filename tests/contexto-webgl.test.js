import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarProtecaoWebGL } from '../src/visual/contexto-webgl.js';

const ler = (caminho) => readFileSync(new URL(`../${caminho}`, import.meta.url), 'utf8');

test('instalarProtecaoWebGL: chama preventDefault, dispara uma vez e remove ouvinte na limpeza', () => {
  const ouvintes = new Map();
  const alvo = {
    addEventListener: (tipo, fn) => ouvintes.set(tipo, fn),
    removeEventListener: (tipo, fn) => {
      if (ouvintes.get(tipo) === fn) ouvintes.delete(tipo);
    },
  };

  let perdas = 0;
  const limpar = instalarProtecaoWebGL(alvo, () => {
    perdas += 1;
  });

  assert.equal(typeof ouvintes.get('webglcontextlost'), 'function');

  let prevenidos = 0;
  const evento = { preventDefault: () => (prevenidos += 1) };
  ouvintes.get('webglcontextlost')(evento);
  ouvintes.get('webglcontextlost')(evento);

  assert.equal(prevenidos, 2);
  assert.equal(perdas, 1, 'aciona aoPerder no maximo uma vez');

  limpar();
  assert.equal(ouvintes.has('webglcontextlost'), false);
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
