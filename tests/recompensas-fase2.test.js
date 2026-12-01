import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RECOMPENSAS_FASE2_MUNDO } from '../src/city/detalhes-lugares.js';
import * as fossilMod from '../src/adventure/fossil-perdido.js';
import * as malaMod from '../src/adventure/mala-da-viagem.js';

const fossil = Object.values(fossilMod).find((v) => v?.id === 'fossil-perdido');
const mala = Object.values(malaMod).find((v) => v?.id === 'mala-da-viagem');

function acharFlagMundo(aventura) {
  return Object.values(aventura)
    .flatMap((v) => (Array.isArray(v) ? v : []))
    .find((p) => p?.tipo === 'mundo')?.flag;
}

test('Fase 2: flags das recompensas 3D batem com as aventuras oficiais', () => {
  assert.ok(fossil, 'aventura fossil-perdido deve estar exportada');
  assert.ok(mala, 'aventura mala-da-viagem deve estar exportada');

  assert.equal(RECOMPENSAS_FASE2_MUNDO.MUSEU.flag, acharFlagMundo(fossil));
  assert.equal(RECOMPENSAS_FASE2_MUNDO.AEROPORTO.flag, acharFlagMundo(mala));
});

test('Fase 2 e Vet: OpenMuseu, OpenAeroporto e DetalhesLugar renderizam recompensas e totem do Vet', () => {
  const museu = fs.readFileSync('src/components/OpenMuseu.jsx', 'utf8');
  const aero = fs.readFileSync('src/components/OpenAeroporto.jsx', 'utf8');
  const detalhes = fs.readFileSync('src/components/DetalhesLugar.jsx', 'utf8');

  assert.ok(museu.includes('ExposicaoFossilPerdido'));
  assert.ok(aero.includes('CarrinhoMalaEntregue'));
  assert.ok(detalhes.includes('size[1] + 1.15'));
});
