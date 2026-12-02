import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ciclarModoCamera, obterModoCamera } from '../src/visual/modo-camera-store.js';

test('HUD câmera: cicla entre cidade e passeio e força cidade no Modo Tranquilo', () => {
  while (obterModoCamera({ tranquilo: false }) !== 'cidade') {
    ciclarModoCamera({ tranquilo: false });
  }
  const ido = ciclarModoCamera({ tranquilo: false });
  assert.equal(ido, 'passeio');
  assert.equal(obterModoCamera({ tranquilo: false }), 'passeio');
  assert.equal(obterModoCamera({ tranquilo: true }), 'cidade');

  const voltou = ciclarModoCamera({ tranquilo: false });
  assert.equal(voltou, 'cidade');
});
