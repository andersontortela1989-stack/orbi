import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { BAIRROS, TODOS_PREDIOS } from '../src/city/bairros.js';
import { CAMINHOS, LARGURA_RUA, LARGURA_RUA_BORDA, TAMPAS_ARREDONDADAS, TENSAO_RUA } from '../src/city/ruas.js';
import { CALCADA_POR_LADO } from '../src/city/geometria.js';

const NOVOS = [
  { slug: 'BOMBEIROS', caminho: 7 },
  { slug: 'TREM', caminho: 8 },
  { slug: 'MUSEU', caminho: 9 },
  { slug: 'AEROPORTO', caminho: 10 },
];

test('Fase 2 (Fatia 1): os 4 novos bairros e prédios existem com paleta própria', () => {
  for (const { slug } of NOVOS) {
    const bairro = BAIRROS.find((b) => b.slug === slug);
    const predio = TODOS_PREDIOS.find((p) => p.slug === slug);
    assert.ok(bairro, `bairro ${slug}`);
    assert.ok(predio, `predio ${slug}`);
    assert.ok(bairro.corChao, `corChao ${slug}`);
    assert.ok(predio.cor, `cor ${slug}`);
    assert.ok(predio.pedido && predio.chegada, `falas ${slug}`);
  }
});

test('Fase 2 (Fatia 1): cada ramal chega à frente (+Z) sem invadir calçadas e com ponta arredondada', () => {
  const meiaBorda = LARGURA_RUA_BORDA / 2;
  for (const { slug, caminho } of NOVOS) {
    const pts = CAMINHOS[caminho];
    assert.ok(pts && pts.length >= 3, `caminho ${caminho} de ${slug}`);
    const tampa = TAMPAS_ARREDONDADAS.find((t) => t.caminho === caminho);
    assert.ok(tampa, `tampa arredondada de ${slug}`);
    assert.deepEqual(tampa.centro, pts[pts.length - 1]);

    const predio = TODOS_PREDIOS.find((p) => p.slug === slug);
    const [px, pz] = predio.pos;
    const [, , l] = predio.size;
    const fim = pts[pts.length - 1];
    assert.equal(fim[0], px, `${slug} alinhado no X da entrada`);
    assert.ok(fim[1] > pz + l / 2 + CALCADA_POR_LADO, `${slug} termina diante da fachada (+Z)`);

    const amostra = new THREE.CatmullRomCurve3(
      pts.map(([x, z]) => new THREE.Vector3(x, 0, z)),
      false,
      'catmullrom',
      TENSAO_RUA
    ).getSpacedPoints(120);

    for (const outro of TODOS_PREDIOS) {
      const [ox, oz] = outro.pos;
      const [ow, , ol] = outro.size;
      const x0 = ox - ow / 2 - CALCADA_POR_LADO;
      const x1 = ox + ow / 2 + CALCADA_POR_LADO;
      const z0 = oz - ol / 2 - CALCADA_POR_LADO;
      const z1 = oz + ol / 2 + CALCADA_POR_LADO;
      for (const p of amostra) {
        const d = Math.hypot(Math.max(x0 - p.x, 0, p.x - x1), Math.max(z0 - p.z, 0, p.z - z1));
        assert.ok(d >= meiaBorda - 0.15, `ramal ${slug} invadiu calçada de ${outro.slug} em [${p.x.toFixed(1)}, ${p.z.toFixed(1)}] (d=${d.toFixed(2)})`);
      }
    }

    const distFrente = fim[1] - (pz + l / 2) - LARGURA_RUA / 2;
    assert.ok(distFrente <= 5.5, `${slug}: leito perto da entrada (${distFrente.toFixed(2)})`);
  }
});
