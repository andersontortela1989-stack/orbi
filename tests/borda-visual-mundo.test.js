import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  LIMITE_DIRIGIVEL,
  MEIO_CHAO,
  gerarBordaVisualMundo,
} from '../src/city/limites-mundo.js';

test('gerarBordaVisualMundo: cobre os 4 lados fora da area dirigivel e dentro do chao', () => {
  const { arvores, arbustos } = gerarBordaVisualMundo();
  assert.ok(arvores.length >= 80, 'deve povoar todo o perimetro com arvores');
  assert.ok(arbustos.length >= 80, 'deve povoar todo o perimetro com arbustos');

  const lados = new Set(arvores.map((a) => a.lado));
  assert.deepEqual([...lados].sort(), ['leste', 'norte', 'oeste', 'sul']);

  for (const item of [...arvores, ...arbustos]) {
    const coordBorda = item.lado === 'norte' || item.lado === 'sul' ? Math.abs(item.z) : Math.abs(item.x);
    assert.ok(
      coordBorda > LIMITE_DIRIGIVEL && coordBorda < MEIO_CHAO,
      `elemento fora da faixa (${LIMITE_DIRIGIVEL}..${MEIO_CHAO}): ${coordBorda}`
    );
  }
});

test('contrato Landscape.jsx: renderiza BORDA_VISUAL via Instances', () => {
  const src = fs.readFileSync('src/components/Landscape.jsx', 'utf8');
  assert.match(src, /gerarBordaVisualMundo\(\)/);
  assert.match(src, /BORDA_VISUAL\.arvores\.map\(/);
  assert.match(src, /BORDA_VISUAL\.arbustos\.map\(/);
});
