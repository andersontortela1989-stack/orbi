import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BAIRROS } from '../src/city/bairros.js';
import { BICHOS } from '../src/city/bichos.js';
import { CARONA_ESPERA_POS } from '../src/city/carona.js';
import { PATIO_PIZZA, PIZZA_LAYOUT, PIZZA_TELHADO } from '../src/city/pizza.js';

const bairroCentro = BAIRROS.find((b) => b.slug === 'CENTRO');
const predioPizza = bairroCentro.predios.find((p) => p.slug === 'PIZZA');
const gato = BICHOS.find((b) => b.slug === 'GATO');

test('Pizza aberta: preserva pegada [12, 6, 12] e pizza gigante cabe no telhado', () => {
  const [w, , l] = predioPizza.size;
  assert.deepEqual(PIZZA_LAYOUT.size, predioPizza.size);
  assert.ok(Math.abs(PIZZA_TELHADO.x) + PIZZA_TELHADO.raio < w / 2, 'pizza cabe em X no telhado');
  assert.ok(Math.abs(PIZZA_TELHADO.z) + PIZZA_TELHADO.raio < l / 2, 'pizza cabe em Z no telhado');
  assert.ok(Math.abs(PIZZA_TELHADO.chamine.x) < w / 2 - 1.0 && Math.abs(PIZZA_TELHADO.chamine.z) < l / 2 - 1.0);
});

test('Pizza aberta: pátio fica sobre a calçada, livre da porta, do GATO e do cão da carona', () => {
  const [px, pz] = predioPizza.pos;
  const { moto, mesas, floreiras } = PATIO_PIZZA;

  assert.ok(moto.x + moto.w / 2 <= -2.8, 'motinha fora da entrada central');
  assert.ok(moto.z >= 6.2 && moto.z <= 7.5, 'motinha sobre a calçada frontal');
  assert.equal(mesas.length, 2);

  for (const fl of floreiras) {
    assert.ok(Math.abs(fl.x) >= 2.0 && fl.z >= 6.2, `floreira ${fl.id} fora da porta`);
  }

  for (const m of mesas) {
    const mx = px + m.x;
    const mz = pz + m.z;
    if (gato) {
      assert.ok(Math.hypot(mx - gato.pos[0], mz - gato.pos[1]) >= 4.0, `${m.id} longe do GATO`);
    }
    assert.ok(Math.hypot(mx - CARONA_ESPERA_POS[0], mz - CARONA_ESPERA_POS[1]) >= 4.0, `${m.id} longe da carona`);
  }
});

test('City.jsx: monta OpenPizza para PIZZA preservando colisor no componente', () => {
  const citySrc = fs.readFileSync('src/components/City.jsx', 'utf8');
  const pizzaSrc = fs.readFileSync('src/components/OpenPizza.jsx', 'utf8');
  assert.ok(citySrc.includes("import { OpenPizza } from './OpenPizza.jsx'"));
  assert.ok(citySrc.includes('<OpenPizza'));
  assert.ok(pizzaSrc.includes('<CuboidCollider args={[w / 2, h / 2, l / 2]} />'));
});
