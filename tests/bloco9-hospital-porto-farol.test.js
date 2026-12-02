import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { sortearChegadaViva, temChegadaViva } from '../src/missions/chegadas-vivas.js';
import { ehLugarVisitaLivre } from '../src/missions/visita-livre.js';
import { salvarFaixaEtaria } from '../src/faixa-etaria.js';
import { TODOS_PREDIOS } from '../src/city/bairros.js';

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

const LUGARES_BLOCO9 = ['HOSPITAL', 'PORTO', 'FAROL'];

test('Bloco 9: HOSPITAL, PORTO e FAROL têm chegada viva, visita livre e 3 faixas sem algarismos na voz', () => {
  for (const slug of LUGARES_BLOCO9) {
    assert.equal(temChegadaViva(slug), true, `${slug} deve ter chegada viva`);
    assert.equal(ehLugarVisitaLivre(slug), true, `${slug} deve aceitar visita livre`);

    for (const faixa of ['3-5', '6-7', '8-10']) {
      let anterior = null;
      for (let i = 0; i < 4; i += 1) {
        const q = sortearChegadaViva(slug, faixa);
        assert.ok(q);
        assert.equal(q.lugar, slug);
        assert.equal(q.faixa, faixa);
        assert.equal(q.opcoes.length, 3);
        const valores = new Set(q.opcoes.map((o) => o.valor));
        assert.equal(valores.size, 3);
        assert.ok(valores.has(q.resposta));
        assert.deepEqual(q.descoberta, { categoria: 'lugares', id: slug });
        if (anterior !== null) {
          assert.notEqual(q.resposta, anterior, `repetição consecutiva em ${slug} (${faixa})`);
        }
        for (const fala of [q.frasePergunta, q.fraseAcerto, q.fraseTenteDeNovo, q.fraseRevela]) {
          assert.equal(/\d/.test(fala), false, `Algarismo na voz em ${slug} (${faixa}): ${fala}`);
        }
        anterior = q.resposta;
      }
    }
  }
});

test('Bloco 9: 100% dos prédios exploráveis da cidade (exceto VET soCiencias) têm chegada viva ativa', () => {
  for (const predio of TODOS_PREDIOS) {
    if (predio.soCiencias) continue;
    assert.equal(
      temChegadaViva(predio.slug),
      true,
      `Prédio ${predio.slug} ficou sem chegada viva`
    );
  }

  salvarFaixaEtaria('8-10');
  for (const slug of LUGARES_BLOCO9) {
    assert.equal(sortearChegadaViva(slug).faixa, '8-10');
  }
});
