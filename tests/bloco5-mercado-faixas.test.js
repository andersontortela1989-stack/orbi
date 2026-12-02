import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { sortearChegadaViva, FRUTAS } from '../src/missions/chegadas-vivas.js';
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

test('Bloco 5: MERCADO em 3-5 anos mantém associação visual por cor', () => {
  const p = sortearChegadaViva('MERCADO', '3-5');
  assert.equal(p.faixa, '3-5');
  assert.equal(p.habilidade, 'cores');
  assert.equal(p.tituloAntes, 'QUAL FRUTA É');
  assert.equal(p.opcoes.length, 3);
  assert.equal(p.descoberta.categoria, 'frutas');
  assert.ok(p.opcoes.some((o) => o.valor === p.resposta));
});

test('Bloco 5: MERCADO em 6-7 anos pergunta pela letra inicial da fruta', () => {
  const p = sortearChegadaViva('MERCADO', '6-7');
  assert.equal(p.faixa, '6-7');
  assert.equal(p.habilidade, 'leituraGlobal');
  assert.equal(p.tituloAntes, 'QUAL FRUTA COMEÇA COM');
  assert.equal(p.tituloDestaque, p.resposta.charAt(0));
  assert.equal(p.opcoes.length, 3);
  assert.equal(p.descoberta.categoria, 'frutas');
  assert.ok(p.frasePergunta.includes(`letra ${p.tituloDestaque}`));
});

test('Bloco 5: MERCADO em 8-10 anos usa lista de compras com duas pistas lógicas', () => {
  const p = sortearChegadaViva('MERCADO', '8-10');
  assert.equal(p.faixa, '8-10');
  assert.equal(p.habilidade, 'leituraGlobal');
  assert.equal(p.tituloAntes, 'LISTA DO ÓRBI:');
  assert.ok(p.tituloDestaque.length >= 10);
  assert.ok(!p.tituloDestaque.includes(p.resposta), 'pista não entrega o nome da fruta');
  assert.equal(p.opcoes.length, 3);
  assert.equal(p.descoberta.categoria, 'frutas');
});

test('Bloco 5: sortearChegadaViva("MERCADO") sem argumento lê a faixa salva pelos pais', () => {
  salvarFaixaEtaria('6-7');
  assert.equal(sortearChegadaViva('MERCADO').faixa, '6-7');

  salvarFaixaEtaria('8-10');
  assert.equal(sortearChegadaViva('MERCADO').faixa, '8-10');

  // Todas as 5 frutas têm iniciais distintas (sem ambiguidade na faixa 6-7)
  const iniciais = new Set(FRUTAS.map((f) => f.slug.charAt(0)));
  assert.equal(iniciais.size, FRUTAS.length);
});
