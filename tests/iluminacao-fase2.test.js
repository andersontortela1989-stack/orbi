import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { FASE2_LUZES } from '../src/city/detalhes-lugares.js';

test('Fase 2: pontos de luz noturna configurados para Bombeiros, Trem, Museu e Aeroporto', () => {
  assert.equal(FASE2_LUZES.BOMBEIROS.length, 2);
  assert.equal(FASE2_LUZES.TREM.length, 2);
  assert.equal(FASE2_LUZES.MUSEU.length, 2);
  assert.equal(FASE2_LUZES.AEROPORTO.postes.length, 2);
  assert.ok(FASE2_LUZES.AEROPORTO.balizadoresPista.length >= 6);
});

test('Fase 2: todos os 4 componentes consomem iluminacaoNoturna e textura radial', () => {
  for (const arquivo of [
    'src/components/OpenBombeiros.jsx',
    'src/components/OpenTrem.jsx',
    'src/components/OpenMuseu.jsx',
    'src/components/OpenAeroporto.jsx',
  ]) {
    const src = fs.readFileSync(arquivo, 'utf8');
    assert.ok(src.includes('iluminacaoNoturna'), arquivo + ' deve usar iluminacaoNoturna');
    assert.ok(src.includes('obterTexturaLuzRadial'), arquivo + ' deve usar obterTexturaLuzRadial');
  }
});
