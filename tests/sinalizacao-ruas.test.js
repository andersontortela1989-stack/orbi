import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { CAMINHOS, LARGURA_RUA, TENSAO_RUA } from '../src/city/ruas.js';
import {
  RAIO_CRUZAMENTO_BORDA,
  RAIO_CRUZAMENTO_FAIXA,
  TRAVESSIAS_PEDESTRES,
  filtrarFaixasForaDeCruzamento,
  gerarTirasFaixasPedestres,
  pontoEmOutraRua,
  pontoEmTravessia,
} from '../src/city/sinalizacao-ruas.js';

test('sinalização de ruas: remove traços dentro de cruzamento e preserva trechos livres', () => {
  const amostras = [
    // Via 0: horizontal em z = 0
    [{ x: -20, z: 0 }, { x: -10, z: 0 }, { x: 0, z: 0 }, { x: 10, z: 0 }, { x: 20, z: 0 }],
    // Via 1: vertical em x = 0
    [{ x: 0, z: -20 }, { x: 0, z: -10 }, { x: 0, z: 0 }, { x: 0, z: 10 }, { x: 0, z: 20 }],
  ];

  const faixas = [
    { id: '0:0', caminhoId: 0, pos: [-15, 0.044, 0], rot: [0, 0, 0] },
    { id: '0:1', caminhoId: 0, pos: [2, 0.044, 0], rot: [0, 0, 0] }, // dentro do cruzamento
    { id: '1:0', caminhoId: 1, pos: [0, 0.044, 15], rot: [0, 0, 0] },
  ];

  const limpas = filtrarFaixasForaDeCruzamento(faixas, amostras, RAIO_CRUZAMENTO_FAIXA);
  assert.deepEqual(limpas.map((f) => f.id), ['0:0', '1:0']);
});

test('sinalização de ruas: linha lateral detecta cruzamento de outra pista sem auto-colisão', () => {
  const amostras = [
    [{ x: 0, z: 0 }, { x: 10, z: 0 }],
    [{ x: 10, z: -10 }, { x: 10, z: 0 }, { x: 10, z: 10 }],
  ];

  assert.equal(pontoEmOutraRua(0, 3.8, 0, amostras, RAIO_CRUZAMENTO_BORDA), false);
  assert.equal(pontoEmOutraRua(10, 3.8, 0, amostras, RAIO_CRUZAMENTO_BORDA), true);
});

test('sinalização de ruas: nenhum traço amarelo da malha viária invade faixas de pedestres', () => {
  const curvas = CAMINHOS.map(
    (c) => new THREE.CatmullRomCurve3(c.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', TENSAO_RUA)
  );
  const amostras = curvas.map((curva) => curva.getSpacedPoints(Math.max(40, Math.ceil(curva.getLength() * 0.6))));
  const candidatas = curvas.flatMap((curva, caminhoId) => {
    const quantidade = Math.max(2, Math.floor(curva.getLength() / 6.8));
    return Array.from({ length: quantidade }, (_, idx) => {
      const p = curva.getPointAt((idx + 0.5) / quantidade);
      return { id: `${caminhoId}:${idx}`, caminhoId, pos: [p.x, 0.044, p.z], rot: [0, 0, 0] };
    });
  });

  const limpas = filtrarFaixasForaDeCruzamento(candidatas, amostras, RAIO_CRUZAMENTO_FAIXA);
  assert.ok(TRAVESSIAS_PEDESTRES.length >= 3);
  for (const f of limpas) {
    assert.equal(pontoEmTravessia(f.pos[0], f.pos[2]), false, `traço ${f.id} invadiu faixa de pedestres`);
  }
});

test('sinalização de ruas: todos os cantos das faixas de pedestres ficam alinhados dentro da pista', () => {
  const curvas = CAMINHOS.map(
    (c) => new THREE.CatmullRomCurve3(c.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'catmullrom', TENSAO_RUA)
  );
  const tiras = gerarTirasFaixasPedestres();
  assert.equal(tiras.length, TRAVESSIAS_PEDESTRES.length * 5);

  const margemLateralMinima = 1.0;
  const limiteLateral = LARGURA_RUA / 2 - margemLateralMinima;

  for (const tira of tiras) {
    const curva = curvas[tira.caminhoId];
    const amostras = curva.getSpacedPoints(400);
    const euler = new THREE.Euler(tira.rot[0], tira.rot[1], tira.rot[2], 'XYZ');
    const hx = tira.escala[0] / 2;
    const hy = tira.escala[1] / 2;
    const cantos = [
      [-hx, -hy],
      [hx, -hy],
      [hx, hy],
      [-hx, hy],
    ];

    for (const [lx, ly] of cantos) {
      const v = new THREE.Vector3(lx, ly, 0).applyEuler(euler);
      const wx = tira.pos[0] + v.x;
      const wz = tira.pos[1] + v.z;
      let menorDist = Infinity;
      for (let i = 0; i < amostras.length; i += 1) {
        const d = Math.hypot(wx - amostras[i].x, wz - amostras[i].z);
        if (d < menorDist) menorDist = d;
      }
      assert.ok(
        menorDist <= limiteLateral,
        `canto da faixa ${tira.travessiaId} vazou da pista (dist=${menorDist.toFixed(2)} > ${limiteLateral})`
      );
    }
  }
});
