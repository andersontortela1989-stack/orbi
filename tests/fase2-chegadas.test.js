import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  sortearChegadaViva,
  ELEMENTOS_BOMBEIROS,
  ELEMENTOS_TREM,
  ELEMENTOS_MUSEU,
  ELEMENTOS_AEROPORTO,
} from '../src/missions/chegadas-vivas.js';
import { ehLugarVisitaLivre } from '../src/missions/visita-livre.js';

const LUGARES_FASE2 = [
  ['BOMBEIROS', ELEMENTOS_BOMBEIROS],
  ['TREM', ELEMENTOS_TREM],
  ['MUSEU', ELEMENTOS_MUSEU],
  ['AEROPORTO', ELEMENTOS_AEROPORTO],
];

test('Fase 2 (Fatia 3): chegadas vivas montam 3 cartas distintas, sem repetição consecutiva e sem algarismos na voz', () => {
  for (const [slug, banco] of LUGARES_FASE2) {
    assert.equal(banco.length, 4, `${slug} tem 4 elementos`);
    let anterior = null;
    for (let i = 0; i < 6; i += 1) {
      const q = sortearChegadaViva(slug);
      assert.ok(q, `sortearChegadaViva(${slug}) retorna pergunta`);
      assert.equal(q.opcoes.length, 3, `${slug} tem 3 opções`);
      const valores = new Set(q.opcoes.map((o) => o.valor));
      assert.equal(valores.size, 3, `${slug} tem 3 opções distintas`);
      assert.ok(valores.has(q.resposta), `${slug} inclui resposta nas opções`);
      assert.notEqual(q.resposta, anterior, `${slug} não repete resposta consecutiva`);
      assert.deepEqual(q.descoberta, { categoria: 'lugares', id: slug });

      for (const fala of [q.frasePergunta, q.fraseAcerto, q.fraseTenteDeNovo, q.fraseRevela]) {
        assert.ok(typeof fala === 'string' && fala.length > 0, `fala preenchida em ${slug}`);
        assert.equal(/\d/.test(fala), false, `sem algarismos na voz em ${slug}: ${fala}`);
      }
      anterior = q.resposta;
    }
  }
});

test('Fase 2 (Fatia 3): os 4 novos lugares suportam visita livre espontânea', () => {
  for (const [slug] of LUGARES_FASE2) {
    assert.equal(ehLugarVisitaLivre(slug), true, `${slug} aceita visita livre`);
  }
});
