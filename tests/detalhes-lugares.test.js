import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  MERCADO_DETALHES,
  PADARIA_DETALHES,
  PARQUE_BALIZADORES,
  SITIO_CELEIRO,
  SITIO_FENOS,
  SITIO_LAMPIOES,
  SLUGS_DETALHES_LUGAR,
  VET_DETALHES,
} from '../src/city/detalhes-lugares.js';
import { PASTO_SITIO } from '../src/city/sitio.js';

test('Fase 3: celeiro e fenos do Sítio ficam fora do pasto dos cavalos', () => {
  const [px, pz] = PASTO_SITIO.centro;
  const [pw, pl] = PASTO_SITIO.tamanho;
  const minX = px - pw / 2;
  const maxX = px + pw / 2;
  const minZ = pz - pl / 2;
  const maxZ = pz + pl / 2;

  const [cx, cz] = SITIO_CELEIRO.pos;
  const dentroPasto = cx > minX && cx < maxX && cz > minZ && cz < maxZ;
  assert.equal(dentroPasto, false);
  assert.ok(SITIO_FENOS.length >= 3);
  assert.ok(SITIO_LAMPIOES.length >= 4);
});

test('Fase 3: Parque, Mercado, Padaria e Vet possuem pontos de luz e adereços válidos', () => {
  assert.deepEqual(SLUGS_DETALHES_LUGAR, ['MERCADO', 'PADARIA', 'VET']);
  assert.equal(PARQUE_BALIZADORES.length, 6);
  assert.equal(MERCADO_DETALHES.bancas.length, 2);
  assert.equal(MERCADO_DETALHES.postes.length, 2);
  assert.equal(PADARIA_DETALHES.mesas.length, 2);
  assert.equal(PADARIA_DETALHES.postes.length, 2);
  assert.equal(VET_DETALHES.postes.length, 2);
});
