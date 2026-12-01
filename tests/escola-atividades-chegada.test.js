import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ATIVIDADES_ESCOLA, sortearChegadaViva } from '../src/missions/chegadas-vivas.js';
import { ehLugarVisitaLivre } from '../src/missions/visita-livre.js';

test('ESCOLA: possui 4 atividades distintas e alterna sem repetir em sequência', () => {
  assert.equal(ATIVIDADES_ESCOLA.length, 4);

  const rodada = [
    sortearChegadaViva('ESCOLA'),
    sortearChegadaViva('ESCOLA'),
    sortearChegadaViva('ESCOLA'),
    sortearChegadaViva('ESCOLA'),
  ];

  const ids = rodada.map((q) => q.idAtividade);
  assert.equal(new Set(ids).size, 4);

  for (const q of rodada) {
    assert.equal(q.lugar, 'ESCOLA');
    assert.equal(q.opcoes.length, 3);
    assert.ok(q.opcoes.some((o) => o.valor === q.resposta));
    for (const fala of [q.frasePergunta, q.fraseAcerto, q.fraseTenteDeNovo, q.fraseRevela]) {
      assert.equal(/\d/.test(fala), false, 'Fala não deve conter algarismos: ' + fala);
    }
  }
});

test('ESCOLA: está liberada para visita livre', () => {
  assert.equal(ehLugarVisitaLivre('ESCOLA'), true);
});
