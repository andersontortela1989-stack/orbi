import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MALA_DA_VIAGEM } from '../src/adventure/mala-da-viagem.js';
import { FOSSIL_PERDIDO } from '../src/adventure/fossil-perdido.js';
import { tentarAventuraFase2 } from '../src/adventure/convites.js';
import { conteudoDescoberta } from '../src/missions/descobertas.js';

test('Fase 2 Aventuras: A Mala da Viagem e O Fóssil Perdido têm estrutura válida e objetos no Caderninho', () => {
  for (const def of [MALA_DA_VIAGEM, FOSSIL_PERDIDO]) {
    assert.ok(def.id && def.titulo && def.bairro);
    assert.ok(Array.isArray(def.etapas) && def.etapas.length >= 5);

    const pergunta = def.etapas.find((e) => e.tipo === 'pergunta');
    assert.ok(pergunta, `${def.id} possui etapa pergunta`);
    assert.equal(pergunta.opcoes.length, 3, `${def.id} possui 3 opções`);
    assert.equal(pergunta.opcoes.filter((o) => o.correta).length, 1, `${def.id} possui 1 opção correta`);

    const premio = def.etapas.find((e) => e.tipo === 'recompensa');
    assert.ok(premio, `${def.id} possui etapa recompensa`);
    for (const d of premio.descobertas) {
      assert.ok(conteudoDescoberta(d.categoria, d.id), `descoberta ${d.categoria}:${d.id} existe no Caderninho`);
    }
  }
});

test('Fase 2 Aventuras: nenhuma fala contém algarismos', () => {
  for (const def of [MALA_DA_VIAGEM, FOSSIL_PERDIDO]) {
    for (const etapa of def.etapas) {
      for (const campo of [etapa.texto, etapa.reforco, etapa.dica, etapa.fala]) {
        if (typeof campo === 'string') {
          assert.equal(/\d/.test(campo), false, `sem algarismos em ${def.id}/${etapa.id}: ${campo}`);
        }
      }
    }
  }
});

test('Fase 2 Aventuras: gatilhos disparam apenas em TREM e BOMBEIROS e permitem fallback se já concluídas', () => {
  let mala = 0;
  let fossil = 0;
  const hooks = {
    iniciarMala: () => { mala += 1; return true; },
    iniciarFossil: () => { fossil += 1; return true; },
  };

  assert.equal(tentarAventuraFase2('TREM', hooks), true);
  assert.equal(mala, 1);
  assert.equal(fossil, 0);

  assert.equal(tentarAventuraFase2('BOMBEIROS', hooks), true);
  assert.equal(fossil, 1);

  assert.equal(tentarAventuraFase2('MUSEU', hooks), false);
  assert.equal(tentarAventuraFase2('AEROPORTO', hooks), false);
  assert.equal(tentarAventuraFase2('TREM', { iniciarMala: () => false, iniciarFossil: () => true }), false);
});
