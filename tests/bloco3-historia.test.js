import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  ADESIVOS_ORIGEM,
  NAVE_POS,
  NAVE_RAIO_ZONA,
  QUADROS_HISTORIA,
  falaChegadaNave,
  falaRespostaGuia,
  legendaRespostaGuia,
} from '../src/city/nave.js';
import { POSTO_POS } from '../src/city/posto.js';
import { GARAGEM_POS } from '../src/city/garagem.js';
import { CAMINHOS, LARGURA_RUA_BORDA } from '../src/city/ruas.js';
import { BAIRROS } from '../src/city/bairros.js';
import { conteudoDescoberta } from '../src/missions/descobertas.js';

function dist2D(a, b) {
  return Math.hypot(a[0] - b[0], a[1] - b[1]);
}

test('Bloco 3: história de origem tem 4 quadros calmos e reforça a inversão pedagógica (guia)', () => {
  assert.equal(QUADROS_HISTORIA.length, 4);
  assert.deepEqual(QUADROS_HISTORIA.map((q) => q.key), ['espaco', 'pouso', 'carro', 'encontro']);
  assert.ok(falaRespostaGuia('Heitor').includes('meu guia na Terra'));
  assert.ok(legendaRespostaGuia('HEITOR').includes('MEU GUIA NA TERRA'));
});

test('Bloco 3: Caderninho traz 3 adesivos de origem falantes, sem contadores ou déficit', () => {
  assert.equal(ADESIVOS_ORIGEM.length, 3);
  for (const item of ADESIVOS_ORIGEM) {
    assert.ok(item.emoji && item.rotulo && item.fato);
    assert.ok(!/\d+\s*de\s*\d+|%/i.test(item.fato));
  }
  const cad = fs.readFileSync('src/components/Caderninho.jsx', 'utf8');
  assert.ok(cad.includes('A HISTÓRIA DO ÓRBI'));
  assert.ok(cad.includes('VER HISTÓRIA'));
});

test('Bloco 3: Nave do Órbi fica em área livre e registra adesivo no Caderninho', () => {
  assert.ok(NAVE_RAIO_ZONA >= 5);
  assert.ok(dist2D(NAVE_POS, [0, 0]) > 15, 'longe do nascimento do carro');
  assert.ok(dist2D(NAVE_POS, POSTO_POS) > 25, 'longe do Posto');
  assert.ok(dist2D(NAVE_POS, GARAGEM_POS) > 25, 'longe da Garagem');

  const adesivo = conteudoDescoberta('objetos', 'nave-do-orbi');
  assert.ok(adesivo);
  assert.equal(adesivo.rotulo, 'NAVE DO ÓRBI');
  assert.ok(falaChegadaNave(false).includes('pousei na Terra'));
  assert.ok(falaChegadaNave(true).includes('estacionada'));

  // Garante que a nave e sua clareira não invadem nenhuma rua nem ilha de bairro
  const folgaRuaMin = LARGURA_RUA_BORDA / 2 + 5.5;
  for (const caminho of CAMINHOS) {
    for (let i = 0; i < caminho.length - 1; i++) {
      const [ax, az] = caminho[i];
      const [bx, bz] = caminho[i + 1];
      const vx = bx - ax;
      const vz = bz - az;
      const len2 = vx * vx + vz * vz;
      const t = len2 === 0 ? 0 : Math.max(0, Math.min(1, ((NAVE_POS[0] - ax) * vx + (NAVE_POS[1] - az) * vz) / len2));
      const d = Math.hypot(NAVE_POS[0] - (ax + t * vx), NAVE_POS[1] - (az + t * vz));
      assert.ok(d >= folgaRuaMin, `nave muito perto da rua: ${d.toFixed(1)}u`);
    }
  }
  for (const b of BAIRROS) {
    const [cx, cz] = b.chao.centro;
    const [w, d] = b.chao.tamanho;
    const dentro = Math.abs(NAVE_POS[0] - cx) < w / 2 + 5 && Math.abs(NAVE_POS[1] - cz) < d / 2 + 5;
    assert.ok(!dentro, `nave invadindo ilha do bairro ${b.slug}`);
  }

  const city = fs.readFileSync('src/components/City.jsx', 'utf8');
  assert.ok(city.includes('<NaveOrbi />'));
});
