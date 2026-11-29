import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BAIRROS } from '../src/city/bairros.js';
import { POSTO_POS, POSTO_SIZE } from '../src/city/posto.js';
import {
  ESCOLA_LAYOUT,
  JANELAS_FRENTE,
  JANELAS_LATERAIS,
  PATIO_ESCOLA,
  QUADRA_ESCOLA,
} from '../src/city/escola.js';

const bairroCentro = BAIRROS.find((b) => b.slug === 'CENTRO');
const predioEscola = bairroCentro.predios.find((p) => p.slug === 'ESCOLA');

test('Escola aberta: preserva pegada [16, 7, 12] e janelas cabem nas fachadas', () => {
  const [w, h, l] = predioEscola.size;
  assert.deepEqual(ESCOLA_LAYOUT.size, predioEscola.size);
  assert.equal(JANELAS_FRENTE.length, 6);
  for (const j of JANELAS_FRENTE) {
    assert.ok(Math.abs(j.x) + j.w / 2 < w / 2, `janela frontal ${j.id} dentro de X`);
    assert.ok(j.y + j.h / 2 < h, `janela frontal ${j.id} dentro da altura`);
  }
  assert.equal(JANELAS_LATERAIS.length, 4);
  for (const j of JANELAS_LATERAIS) {
    assert.ok(Math.abs(j.z) + j.l / 2 < l / 2, `janela lateral ${j.id} dentro de Z`);
  }
});

test('Escola aberta: pátio frontal não invade a faixa leste da Horta nem a porta', () => {
  const { onibus, mastro, banco, floreiras } = PATIO_ESCOLA;
  assert.ok(onibus.x + onibus.w / 2 <= -3.5, 'ônibus escolar fora da entrada central');
  assert.ok(onibus.z - onibus.l / 2 >= 6.0 && onibus.z + onibus.l / 2 <= 8.0, 'ônibus sobre a calçada frontal');
  assert.ok(mastro.x < -7.5 && mastro.z >= 6.0, 'mastro no canto frontal-esquerdo');
  assert.ok(banco.x >= 4.5 && banco.z >= 6.2, 'banco fora da entrada e fora da Horta');
  for (const fl of floreiras) {
    assert.ok(Math.abs(fl.x) >= 3.0 && fl.z >= 6.2, `floreira ${fl.id} fora da porta`);
  }
});

test('Escola aberta: Pátio de Educação Física cabe no chão do CENTRO sem tocar Posto nem Escola', () => {
  const [ex, ez] = predioEscola.pos;
  const [cx, cz] = bairroCentro.chao.centro;
  const [cw, cl] = bairroCentro.chao.tamanho;

  const minX = ex + QUADRA_ESCOLA.x - QUADRA_ESCOLA.w / 2;
  const maxX = ex + QUADRA_ESCOLA.x + QUADRA_ESCOLA.w / 2;
  const minZ = ez + QUADRA_ESCOLA.z - QUADRA_ESCOLA.l / 2;
  const maxZ = ez + QUADRA_ESCOLA.z + QUADRA_ESCOLA.l / 2;

  assert.ok(minX >= cx - cw / 2 + 2.0, 'quadra dentro da borda oeste do CENTRO');
  assert.ok(maxX <= ex - predioEscola.size[0] / 2 - 2.5, 'quadra separada do prédio da Escola');
  assert.ok(minZ >= POSTO_POS[1] + POSTO_SIZE[2] / 2 + 2.5, 'quadra abaixo do Posto com folga');
  assert.ok(maxZ <= cz + cl / 2 - 6.0, 'quadra longe da estrada ao sul');
  assert.ok(QUADRA_ESCOLA.pisoW < QUADRA_ESCOLA.w && QUADRA_ESCOLA.pisoL < QUADRA_ESCOLA.l);
});

test('City.jsx: monta OpenEscola para ESCOLA preservando colisor no componente', () => {
  const citySrc = fs.readFileSync('src/components/City.jsx', 'utf8');
  const escolaSrc = fs.readFileSync('src/components/OpenEscola.jsx', 'utf8');
  assert.ok(citySrc.includes("import { OpenEscola } from './OpenEscola.jsx'"));
  assert.ok(citySrc.includes('<OpenEscola'));
  assert.ok(escolaSrc.includes('<CuboidCollider args={[w / 2, h / 2, l / 2]} />'));
  assert.ok(escolaSrc.includes('PatioEducacaoFisica'));
});
