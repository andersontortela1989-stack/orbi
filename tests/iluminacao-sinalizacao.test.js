import { test } from 'node:test';
import assert from 'node:assert/strict';
import { iluminacaoNoturna } from '../src/visual/iluminacao-noturna.js';
import { PLACAS_ESTRADA } from '../src/city/placas-estrada.js';

test('iluminação noturna: apaga de dia, aquece no entardecer e brilha à noite', () => {
  const dia = iluminacaoNoturna('dia');
  const tarde = iluminacaoNoturna('entardecer');
  const noite = iluminacaoNoturna('noite');

  assert.equal(dia.ativa, false);
  assert.equal(dia.opacidadePoste, 0);
  assert.equal(dia.opacidadeFarol, 0);

  assert.equal(tarde.ativa, true);
  assert.ok(tarde.opacidadePoste > 0 && tarde.opacidadePoste < noite.opacidadePoste);
  assert.ok(tarde.opacidadeFarol > 0 && tarde.opacidadeFarol < noite.opacidadeFarol);

  assert.equal(noite.ativa, true);
  assert.ok(noite.emissiveFarol > tarde.emissiveFarol);
});

test('iluminação noturna: Modo Tranquilo suaviza brilho noturno', () => {
  const normal = iluminacaoNoturna('noite', { tranquilo: false });
  const calmo = iluminacaoNoturna('noite', { tranquilo: true });

  assert.equal(calmo.ativa, true);
  assert.ok(calmo.opacidadePoste < normal.opacidadePoste);
  assert.ok(calmo.opacidadeFarol < normal.opacidadeFarol);
});

test('placas direcionais: todas possuem id, texto e coordenadas válidas', () => {
  assert.ok(PLACAS_ESTRADA.length >= 6);
  for (const p of PLACAS_ESTRADA) {
    assert.ok(p.id && typeof p.texto === 'string' && p.texto.length > 0);
    assert.equal(p.pos.length, 2);
    assert.ok(Number.isFinite(p.pos[0]) && Number.isFinite(p.pos[1]));
  }
});
