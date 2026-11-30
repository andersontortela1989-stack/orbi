import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CORES_CARRO, tintaDoCarro } from '../src/city/garagem.js';
import { sortearChegadaViva, ELEMENTOS_AREA_KIDS } from '../src/missions/chegadas-vivas.js';
import { ehLugarVisitaLivre } from '../src/missions/visita-livre.js';

test('Garagem ampliada: inclui cores inclusivas (Rosa, Lilás, Pêssego, Menta, Violeta) com tintas válidas', () => {
  const ids = new Set(CORES_CARRO.map((c) => c.id));
  for (const id of ['coral', 'sol', 'rosa', 'lilas', 'ceu', 'pessego', 'menta', 'capim', 'violeta', 'nuvem']) {
    assert.ok(ids.has(id), `cor ${id} presente`);
    assert.match(tintaDoCarro(id), /^#[0-9A-Fa-f]{6}$/, `tinta válida para ${id}`);
  }
  assert.equal(CORES_CARRO.length, 10);
});

test('Área Kids: perguntas sobre o brincar montam 3 cartas distintas, sem algarismos na voz e com visita livre', () => {
  assert.equal(ELEMENTOS_AREA_KIDS.length, 4);
  assert.equal(ehLugarVisitaLivre('AREA_KIDS'), true);
  let anterior = null;
  for (let i = 0; i < 6; i += 1) {
    const q = sortearChegadaViva('AREA_KIDS');
    assert.ok(q);
    assert.equal(q.opcoes.length, 3);
    const valores = new Set(q.opcoes.map((o) => o.valor));
    assert.equal(valores.size, 3);
    assert.ok(valores.has(q.resposta));
    assert.notEqual(q.resposta, anterior);
    for (const fala of [q.frasePergunta, q.fraseAcerto, q.fraseTenteDeNovo, q.fraseRevela]) {
      assert.equal(/\d/.test(fala), false, `sem algarismos na voz: ${fala}`);
    }
    anterior = q.resposta;
  }
});
