import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BAIRROS, TODOS_PREDIOS } from '../src/city/bairros.js';
import {
  BOMBEIROS_LAYOUT,
  TREM_LAYOUT,
  MUSEU_LAYOUT,
  AEROPORTO_LAYOUT,
} from '../src/city/fase2-open.js';

const ler = (rel) => readFileSync(new URL(`../${rel}`, import.meta.url), 'utf8');

function limitesIlha(slug) {
  const bairro = BAIRROS.find((b) => b.slug === slug);
  const predio = TODOS_PREDIOS.find((p) => p.slug === slug);
  const [cx, cz] = bairro.chao.centro;
  const [cw, cl] = bairro.chao.tamanho;
  const [px, pz] = predio.pos;
  return {
    minX: cx - cw / 2 - px,
    maxX: cx + cw / 2 - px,
    minZ: cz - cl / 2 - pz,
    maxZ: cz + cl / 2 - pz,
  };
}

function cabeNaIlha(box, ilha, nome) {
  const mw = (box.w ?? box.r * 2) / 2;
  const ml = (box.l ?? box.r * 2) / 2;
  assert.ok(box.x - mw >= ilha.minX, `${nome} saiu a oeste`);
  assert.ok(box.x + mw <= ilha.maxX, `${nome} saiu a leste`);
  assert.ok(box.z - ml >= ilha.minZ, `${nome} saiu ao norte`);
  assert.ok(box.z + ml <= ilha.maxZ, `${nome} saiu ao sul`);
}

test('Fase 2 (Fatia 2): pegadas dos 4 layouts batem exatamente com bairros.js', () => {
  const mapa = [
    ['BOMBEIROS', BOMBEIROS_LAYOUT],
    ['TREM', TREM_LAYOUT],
    ['MUSEU', MUSEU_LAYOUT],
    ['AEROPORTO', AEROPORTO_LAYOUT],
  ];
  for (const [slug, layout] of mapa) {
    const predio = TODOS_PREDIOS.find((p) => p.slug === slug);
    assert.deepEqual([...layout.size], predio.size, `size de ${slug}`);
  }
});

test('Fase 2 (Fatia 2): adereços externos cabem dentro da ilha de cada bairro', () => {
  const ilhaB = limitesIlha('BOMBEIROS');
  cabeNaIlha(BOMBEIROS_LAYOUT.caminhao, ilhaB, 'caminhao bombeiros');
  cabeNaIlha(BOMBEIROS_LAYOUT.hidrante, ilhaB, 'hidrante bombeiros');

  const ilhaT = limitesIlha('TREM');
  cabeNaIlha(TREM_LAYOUT.trilhos, ilhaT, 'trilhos trem');
  cabeNaIlha(TREM_LAYOUT.composicao, ilhaT, 'composicao trem');

  const ilhaM = limitesIlha('MUSEU');
  cabeNaIlha(MUSEU_LAYOUT.esculturaOeste, ilhaM, 'escultura oeste museu');
  cabeNaIlha(MUSEU_LAYOUT.fossilLeste, ilhaM, 'fossil leste museu');

  const ilhaA = limitesIlha('AEROPORTO');
  cabeNaIlha(AEROPORTO_LAYOUT.torre, ilhaA, 'torre aeroporto');
  cabeNaIlha(AEROPORTO_LAYOUT.pista, ilhaA, 'pista aeroporto');
  cabeNaIlha(AEROPORTO_LAYOUT.aviao, ilhaA, 'aviao aeroporto');
  cabeNaIlha(AEROPORTO_LAYOUT.biruta, ilhaA, 'biruta aeroporto');
});

test('Fase 2 (Fatia 2): City.jsx monta os 4 Open* preservando colisores nos componentes', () => {
  const city = ler('src/components/City.jsx');
  const comps = [
    ['BOMBEIROS', 'OpenBombeiros'],
    ['TREM', 'OpenTrem'],
    ['MUSEU', 'OpenMuseu'],
    ['AEROPORTO', 'OpenAeroporto'],
  ];
  for (const [slug, nome] of comps) {
    assert.ok(city.includes(`<${nome} key={p.slug} floorPos={p.pos} />`), `City monta ${nome}`);
    const src = ler(`src/components/${nome}.jsx`);
    assert.ok(src.includes('<RigidBody') && src.includes('<CuboidCollider'), `${nome} preserva colisor (${slug})`);
  }
});
