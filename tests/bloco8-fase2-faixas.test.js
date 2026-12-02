import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { sortearChegadaViva } from '../src/missions/chegadas-vivas.js';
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

const LUGARES_BLOCO8 = ['SHOPPING', 'SÍTIO', 'BOMBEIROS', 'TREM', 'MUSEU', 'AEROPORTO'];

test('Bloco 8: todos os 6 locais da Fase 2 cobrem 3-5, 6-7 e 8-10 sem algarismos na voz', () => {
  for (const slug of LUGARES_BLOCO8) {
    for (const faixa of ['3-5', '6-7', '8-10']) {
      let anterior = null;
      for (let i = 0; i < 4; i += 1) {
        const q = sortearChegadaViva(slug, faixa);
        assert.ok(q, `pergunta nula em ${slug} (${faixa})`);
        assert.equal(q.faixa, faixa);
        assert.equal(q.opcoes.length, 3);
        const valores = new Set(q.opcoes.map((o) => o.valor));
        assert.equal(valores.size, 3, `opções duplicadas em ${slug} (${faixa})`);
        assert.ok(valores.has(q.resposta), `resposta ausente em ${slug} (${faixa})`);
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

test('Bloco 8: leitura automática da faixa salva funciona nos 6 locais da Fase 2', () => {
  salvarFaixaEtaria('8-10');
  for (const slug of LUGARES_BLOCO8) {
    assert.equal(sortearChegadaViva(slug).faixa, '8-10');
  }

  salvarFaixaEtaria('6-7');
  for (const slug of LUGARES_BLOCO8) {
    assert.equal(sortearChegadaViva(slug).faixa, '6-7');
  }
});
