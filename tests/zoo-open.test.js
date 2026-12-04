import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BAIRROS } from '../src/city/bairros.js';
import { BICHOS } from '../src/city/bichos.js';
import { PORTAL_ZOO, RECINTOS_ZOO, ZOO_LAYOUT } from '../src/city/zoo.js';

const bairroParque = BAIRROS.find((b) => b.slug === 'PARQUE');
const predioZoo = bairroParque.predios.find((p) => p.slug === 'ZOO');
const vaca = BICHOS.find((b) => b.slug === 'VACA');

test('Zoo aberto: preserva pegada [12, 6, 12], portal e múltiplos recintos educativos', () => {
  assert.deepEqual(ZOO_LAYOUT.size, predioZoo.size);
  assert.equal(PORTAL_ZOO.z, 6.4);
  assert.equal(RECINTOS_ZOO.length, 3);
});

test('Zoo aberto: recintos cabem no chão do bairro PARQUE e preservam o bicho VACA', () => {
  const [zx, zz] = predioZoo.pos;
  const [cx, cz] = bairroParque.chao.centro;
  const [cw, cl] = bairroParque.chao.tamanho;

  for (const r of RECINTOS_ZOO) {
    const minX = zx + r.x - r.w / 2;
    const maxX = zx + r.x + r.w / 2;
    const minZ = zz + r.z - r.l / 2;
    const maxZ = zz + r.z + r.l / 2;

    assert.ok(minX >= cx - cw / 2 + 1.0, `recinto ${r.id} dentro da borda oeste do bairro`);
    assert.ok(maxX <= cx + cw / 2 - 1.0, `recinto ${r.id} dentro da borda leste do bairro`);
    assert.ok(minZ >= cz - cl / 2 + 1.0, `recinto ${r.id} dentro da borda norte do bairro`);
    assert.ok(maxZ <= cz + cl / 2 - 1.0, `recinto ${r.id} dentro da borda sul do bairro`);

    if (vaca) {
      const dx = Math.max(minX - vaca.pos[0], 0, vaca.pos[0] - maxX);
      const dz = Math.max(minZ - vaca.pos[1], 0, vaca.pos[1] - maxZ);
      assert.ok(Math.hypot(dx, dz) >= 2.0, `recinto ${r.id} mantém distância do bicho VACA`);
    }
  }
});

test('City.jsx: monta OpenZoo para ZOO preservando colisor no componente', () => {
  const citySrc = fs.readFileSync('src/components/City.jsx', 'utf8');
  const zooSrc = fs.readFileSync('src/components/OpenZoo.jsx', 'utf8');
  assert.ok(citySrc.includes("import { OpenZoo } from './OpenZoo.jsx'"));
  assert.ok(citySrc.includes('<OpenZoo'));
  assert.ok(zooSrc.includes('<CuboidCollider args={[w / 2, h / 2, l / 2]} />'));
});

test('OpenZoo.jsx: exibe o letreiro ZOO apenas uma vez (sem duplicar no portal)', () => {
  const zooSrc = fs.readFileSync('src/components/OpenZoo.jsx', 'utf8');
  const rotulos = zooSrc.match(/>\s*ZOO\s*</g) ?? [];
  assert.equal(rotulos.length, 1, 'OpenZoo deve renderizar somente um letreiro ZOO');
});
