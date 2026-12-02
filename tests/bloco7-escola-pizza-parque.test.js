import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import {
  ATIVIDADES_ESCOLA,
  ATIVIDADES_ESCOLA_6_7,
  ATIVIDADES_ESCOLA_8_10,
  sortearChegadaViva,
  temChegadaViva,
} from '../src/missions/chegadas-vivas.js';
import { ehLugarVisitaLivre } from '../src/missions/visita-livre.js';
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

test('Bloco 7 — ESCOLA: 4 atividades por faixa (3-5, 6-7, 8-10) sem algarismos nas falas', () => {
  assert.equal(ATIVIDADES_ESCOLA.length, 4);
  assert.equal(ATIVIDADES_ESCOLA_6_7.length, 4);
  assert.equal(ATIVIDADES_ESCOLA_8_10.length, 4);

  for (const faixa of ['3-5', '6-7', '8-10']) {
    const rodada = [
      sortearChegadaViva('ESCOLA', faixa),
      sortearChegadaViva('ESCOLA', faixa),
      sortearChegadaViva('ESCOLA', faixa),
      sortearChegadaViva('ESCOLA', faixa),
    ];
    assert.equal(new Set(rodada.map((q) => q.idAtividade)).size, 4);
    for (const q of rodada) {
      assert.equal(q.faixa, faixa);
      assert.equal(q.opcoes.length, 3);
      assert.ok(q.opcoes.some((o) => o.valor === q.resposta));
      for (const fala of [q.frasePergunta, q.fraseAcerto, q.fraseTenteDeNovo, q.fraseRevela]) {
        assert.equal(/\d/.test(fala), false, `Fala com algarismo em ESCOLA (${faixa}): ${fala}`);
      }
    }
  }
});

test('Bloco 7 — PIZZA: ativa chegada viva + visita livre calibrada em 3-5, 6-7 e 8-10', () => {
  assert.equal(temChegadaViva('PIZZA'), true);
  assert.equal(ehLugarVisitaLivre('PIZZA'), true);

  for (const faixa of ['3-5', '6-7', '8-10']) {
    const q = sortearChegadaViva('PIZZA', faixa);
    assert.equal(q.lugar, 'PIZZA');
    assert.equal(q.faixa, faixa);
    assert.equal(q.opcoes.length, 3);
    assert.ok(q.opcoes.some((o) => o.valor === q.resposta));
    assert.equal(q.descoberta.id, 'PIZZA');
    for (const fala of [q.frasePergunta, q.fraseAcerto, q.fraseTenteDeNovo, q.fraseRevela]) {
      assert.equal(/\d/.test(fala), false, `Fala com algarismo em PIZZA (${faixa}): ${fala}`);
    }
  }
});

test('Bloco 7 — PARQUE: preserva canteiro em 3-5 e ativa plantas (6-7) e reciclagem (8-10)', () => {
  const p35 = sortearChegadaViva('PARQUE', '3-5');
  assert.equal(p35.faixa, '3-5');
  assert.equal(p35.habilidade, 'contagem');
  assert.equal(p35.mostra, null);

  const p67 = sortearChegadaViva('PARQUE', '6-7');
  assert.equal(p67.faixa, '6-7');
  assert.equal(p67.habilidade, 'cienciasVida');
  assert.equal(p67.opcoes.length, 3);

  const p810 = sortearChegadaViva('PARQUE', '8-10');
  assert.equal(p810.faixa, '8-10');
  assert.equal(p810.habilidade, 'cienciasVida');
  assert.ok(p810.tituloAntes.includes('LIXEIRA'));
  assert.equal(p810.opcoes.length, 3);

  salvarFaixaEtaria('6-7');
  assert.equal(sortearChegadaViva('ESCOLA').faixa, '6-7');
  assert.equal(sortearChegadaViva('PIZZA').faixa, '6-7');
  assert.equal(sortearChegadaViva('PARQUE').faixa, '6-7');
});
