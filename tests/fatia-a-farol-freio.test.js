import { test } from 'node:test';
import assert from 'node:assert/strict';
import { estadoLanternas } from '../src/visual/carro-dinamica.js';

test('Fatia A: freio e ré acendem halos suaves e respeitam Modo Tranquilo', () => {
  const normalFreio = estadoLanternas({ down: false, space: true, vF: 8, luzNoiteAtiva: true, tranquilo: false });
  assert.equal(normalFreio.freio, true);
  assert.ok(normalFreio.opacidadeHaloFreio > 0.3);

  const tranquiloFreio = estadoLanternas({ down: false, space: true, vF: 8, luzNoiteAtiva: true, tranquilo: true });
  assert.ok(tranquiloFreio.opacidadeHaloFreio < normalFreio.opacidadeHaloFreio);

  const reAtiva = estadoLanternas({ down: true, space: false, vF: 0, luzNoiteAtiva: false, tranquilo: false });
  assert.equal(reAtiva.re, true);
  assert.ok(reAtiva.opacidadeHaloRe > 0);
});
