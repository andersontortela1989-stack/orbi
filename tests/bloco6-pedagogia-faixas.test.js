import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { sortearChegadaViva, sortearPerguntaClube } from '../src/missions/chegadas-vivas.js';
import { salvarFaixaEtaria } from '../src/faixa-etaria.js';

function criarStorageMock() {
  const mapa = new Map();
  return {
    getItem: (k) => (mapa.has(k) ? mapa.get(k) : null),
    setItem: (k, v) => mapa.set(k, String(v)),
    removeItem: (k) => mapa.delete(k),
  };
}

beforeEach(() => {
  globalThis.localStorage = criarStorageMock();
});

test('Bloco 6 — PADARIA: calibra contagem (3-5), soma de fornadas (6-7) e moedas (8-10)', () => {
  const p35 = sortearChegadaViva('PADARIA', '3-5');
  assert.equal(p35.faixa, '3-5');
  assert.equal(p35.habilidade, 'contagem');
  assert.ok(p35.mostra?.quantidade >= 2);
  assert.equal(p35.opcoes.length, 3);

  const p67 = sortearChegadaViva('PADARIA', '6-7');
  assert.equal(p67.faixa, '6-7');
  assert.equal(p67.habilidade, 'adicao');
  assert.ok(Array.isArray(p67.mostra?.grupos) && p67.mostra.grupos.length === 2);
  const somaEsperada = p67.mostra.grupos[0] + p67.mostra.grupos[1];
  assert.equal(p67.resposta, String(somaEsperada));
  assert.ok(!/\d/.test(p67.frasePergunta), 'fala sem algarismos para TTS');

  const p810 = sortearChegadaViva('PADARIA', '8-10');
  assert.equal(p810.faixa, '8-10');
  assert.equal(p810.habilidade, 'adicao');
  assert.ok(p810.tituloAntes.includes('MOEDAS'));
  assert.equal(p810.opcoes.length, 3);
  assert.ok(p810.opcoes.some((o) => o.valor === p810.resposta));
  assert.ok(!/\d/.test(p810.frasePergunta), 'fala sem algarismos para TTS');
});

test('Bloco 6 — ZOO: calibra som (3-5), hábito (6-7) e classificação biológica (8-10)', () => {
  const z35 = sortearChegadaViva('ZOO', '3-5');
  assert.equal(z35.faixa, '3-5');
  assert.equal(z35.habilidade, 'cienciasVida');
  assert.equal(z35.tituloAntes, 'QUAL DESSES FAZ');

  const z67 = sortearChegadaViva('ZOO', '6-7');
  assert.equal(z67.faixa, '6-7');
  assert.equal(z67.habilidade, 'cienciasVida');
  assert.equal(z67.tituloAntes, 'QUAL BICHO');
  assert.equal(z67.opcoes.length, 3);

  const z810 = sortearChegadaViva('ZOO', '8-10');
  assert.equal(z810.faixa, '8-10');
  assert.equal(z810.habilidade, 'cienciasVida');
  assert.equal(z810.tituloAntes, 'QUEM É:');
  assert.equal(z810.opcoes.length, 3);
});

test('Bloco 6 — ESTÁDIO: apoio de cor (3-5), país/clube (6-7) e continente/região sem ambiguidade (8-10)', () => {
  const e35 = sortearChegadaViva('ESTÁDIO', '3-5');
  assert.equal(e35.faixa, '3-5');
  assert.equal(e35.habilidade, 'geografia');
  assert.ok(e35.dica.startsWith('DICA:'));

  const e67 = sortearChegadaViva('ESTÁDIO', '6-7');
  assert.equal(e67.faixa, '6-7');
  assert.equal(e67.habilidade, 'geografia');

  const e810A = sortearChegadaViva('ESTÁDIO', '8-10');
  const e810B = sortearChegadaViva('ESTÁDIO', '8-10');
  for (const q of [e810A, e810B]) {
    assert.equal(q.faixa, '8-10');
    assert.equal(q.opcoes.length, 3);
    assert.ok(q.opcoes.every((o) => Boolean(o.rotulo)), '8-10 exibe o nome nas cartas');
    assert.ok(!/copa/i.test(q.frasePergunta + q.tituloAntes), 'guard-rail IP: zero menção a Copa');
  }

  const clube810 = sortearPerguntaClube('ESTÁDIO', '8-10');
  assert.equal(clube810.faixa, '8-10');
  assert.equal(clube810.tituloAntes, 'QUAL CLUBE É DA REGIÃO');
  assert.equal(clube810.opcoes.length, 3);
});

test('Bloco 6: leitura automática da faixa salva funciona em PADARIA, ZOO e ESTÁDIO', () => {
  salvarFaixaEtaria('8-10');
  assert.equal(sortearChegadaViva('PADARIA').faixa, '8-10');
  assert.equal(sortearChegadaViva('ZOO').faixa, '8-10');
  assert.equal(sortearChegadaViva('ESTÁDIO').faixa, '8-10');
});
