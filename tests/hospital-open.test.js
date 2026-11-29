import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BAIRROS } from '../src/city/bairros.js';
import {
  HELIPONTO_HOSPITAL,
  HOSPITAL_LAYOUT,
  JANELAS_HOSPITAL_FRENTE,
  JANELAS_HOSPITAL_LATERAIS,
  PATIO_HOSPITAL,
} from '../src/city/hospital.js';

const bairroCentro = BAIRROS.find((b) => b.slug === 'CENTRO');
const predioHospital = bairroCentro.predios.find((p) => p.slug === 'HOSPITAL');

test('Hospital aberto: preserva pegada [14, 10, 14] e janelas cabem nas fachadas', () => {
  const [w, h, l] = predioHospital.size;
  assert.deepEqual(HOSPITAL_LAYOUT.size, predioHospital.size);
  assert.equal(JANELAS_HOSPITAL_FRENTE.length, 7);
  for (const j of JANELAS_HOSPITAL_FRENTE) {
    assert.ok(Math.abs(j.x) + j.w / 2 < w / 2, `janela frontal ${j.id} dentro de X`);
    assert.ok(j.y + j.h / 2 < h, `janela frontal ${j.id} dentro da altura`);
  }
  assert.equal(JANELAS_HOSPITAL_LATERAIS.length, 6);
  for (const j of JANELAS_HOSPITAL_LATERAIS) {
    assert.ok(Math.abs(j.z) + j.l / 2 < l / 2, `janela lateral ${j.id} dentro de Z`);
  }
});

test('Hospital aberto: heliponto cabe no telhado e pátio frontal não bloqueia a porta', () => {
  const [w, , l] = predioHospital.size;
  assert.ok(Math.abs(HELIPONTO_HOSPITAL.x) + HELIPONTO_HOSPITAL.raio < w / 2, 'heliponto cabe em X');
  assert.ok(Math.abs(HELIPONTO_HOSPITAL.z) + HELIPONTO_HOSPITAL.raio < l / 2, 'heliponto cabe em Z');

  const { ambulancia, banco, totem, floreiras } = PATIO_HOSPITAL;
  assert.ok(ambulancia.x + ambulancia.w / 2 <= -2.8, 'ambulância fora da entrada central');
  assert.ok(ambulancia.z - ambulancia.l / 2 >= 7.0 && ambulancia.z + ambulancia.l / 2 <= 9.0, 'ambulância na calçada frontal');
  assert.ok(banco.x >= 3.0 && banco.z >= 7.2, 'banco fora da entrada');
  assert.ok(totem.x >= 5.5 && totem.z >= 7.2, 'totem no canto frontal-direito');
  for (const fl of floreiras) {
    assert.ok(Math.abs(fl.x) >= 2.2 && fl.z >= 7.2, `floreira ${fl.id} fora da porta`);
  }
});

test('City.jsx: monta OpenHospital para HOSPITAL preservando colisor no componente', () => {
  const citySrc = fs.readFileSync('src/components/City.jsx', 'utf8');
  const hospSrc = fs.readFileSync('src/components/OpenHospital.jsx', 'utf8');
  assert.ok(citySrc.includes("import { OpenHospital } from './OpenHospital.jsx'"));
  assert.ok(citySrc.includes('<OpenHospital'));
  assert.ok(hospSrc.includes('<CuboidCollider args={[w / 2, h / 2, l / 2]} />'));
});
