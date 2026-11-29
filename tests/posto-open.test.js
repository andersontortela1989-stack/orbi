import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ILHAS_POSTO,
  LOJA_POSTO,
  PATIO_POSTO,
  PILARES_POSTO,
  POSTO_LAYOUT,
  POSTO_POS,
  POSTO_SIZE,
} from '../src/city/posto.js';
import { QUADRA_ESCOLA } from '../src/city/escola.js';
import { BAIRROS } from '../src/city/bairros.js';

const bairroCentro = BAIRROS.find((b) => b.slug === 'CENTRO');
const predioEscola = bairroCentro.predios.find((p) => p.slug === 'ESCOLA');

test('Posto aberto: preserva POSTO_POS, POSTO_SIZE e libera corredor central entre as ilhas', () => {
  const [w, h, l] = POSTO_SIZE;
  assert.deepEqual(POSTO_POS, [-34, 24]);
  assert.deepEqual(POSTO_LAYOUT.size, POSTO_SIZE);
  assert.ok(LOJA_POSTO.w < w && LOJA_POSTO.h < h, 'loja cabe na pegada');
  assert.ok(LOJA_POSTO.z + LOJA_POSTO.l / 2 < 0, 'loja fica nos fundos (-Z)');

  assert.equal(PILARES_POSTO.length, 4);
  for (const p of PILARES_POSTO) {
    assert.ok(Math.abs(p.x) < w / 2 && Math.abs(p.z) < l / 2, `pilar ${p.id} dentro da pegada`);
  }

  assert.equal(ILHAS_POSTO.length, 2);
  const [esq, dir] = ILHAS_POSTO;
  const vaoCentral = (dir.x - dir.w / 2) - (esq.x + esq.w / 2);
  assert.ok(vaoCentral >= 3.8, 'corredor central amplo para o carro entrar sob a cobertura');
  for (const ilha of ILHAS_POSTO) {
    assert.ok(Math.abs(ilha.x) + ilha.w / 2 < w / 2, `ilha ${ilha.id} dentro de X`);
    assert.ok(ilha.z > 0 && ilha.z + ilha.l / 2 < l / 2, `ilha ${ilha.id} sob a cobertura`);
  }
});

test('Posto aberto: totem e calibrador respeitam folga até a quadra da Escola', () => {
  const quadraMinZ = predioEscola.pos[1] + QUADRA_ESCOLA.z - QUADRA_ESCOLA.l / 2;
  const totemMundoZ = POSTO_POS[1] + PATIO_POSTO.totem.z;
  const calMundoZ = POSTO_POS[1] + PATIO_POSTO.calibrador.z;

  assert.ok(totemMundoZ < quadraMinZ - 2.5, 'totem longe da quadra da Escola');
  assert.ok(calMundoZ < quadraMinZ - 2.5, 'calibrador longe da quadra da Escola');
});

test('GasStation.jsx: monta OpenPosto com ZoneSensor e colisor restrito à loja nos fundos', () => {
  const gasSrc = fs.readFileSync('src/components/GasStation.jsx', 'utf8');
  const postoSrc = fs.readFileSync('src/components/OpenPosto.jsx', 'utf8');
  assert.ok(gasSrc.includes("import { OpenPosto } from './OpenPosto.jsx'"));
  assert.ok(gasSrc.includes('<OpenPosto'));
  assert.ok(gasSrc.includes('<ZoneSensor'));
  assert.ok(postoSrc.includes('<CuboidCollider args={[loja.w / 2, loja.h / 2, loja.l / 2]} />'));
});
