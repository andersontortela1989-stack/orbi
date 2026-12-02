import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Fix visual: .viva-som--neutro usa box-decoration-break: clone para não partir bordas em 2 linhas', () => {
  const css = fs.readFileSync('src/styles.css', 'utf8');
  const idx = css.indexOf('.viva-som--neutro');
  assert.ok(idx > 0);
  const trecho = css.slice(idx, idx + 320);
  assert.ok(trecho.includes('box-decoration-break: clone'));
  assert.ok(trecho.includes('-webkit-box-decoration-break: clone'));
});

test('Bloco 10: StartSky3D carrega Three.js dinamicamente, sem Rapier, com cleanup e guard-rails TEA', () => {
  const sky = fs.readFileSync('src/components/StartSky3D.jsx', 'utf8');
  assert.ok(sky.includes("import('three')"), 'carregamento dinâmico de Three.js');
  assert.equal(/from ['"]three['"]/.test(sky), false, 'sem import estático de three no bundle inicial');
  assert.equal(sky.includes('rapier'), false, 'sem física Rapier na tela inicial');
  assert.ok(sky.includes('prefers-reduced-motion'), 'respeita movimento reduzido');
  assert.ok(sky.includes('document.hidden'), 'pausa quando a aba está oculta');
  assert.ok(sky.includes('renderer.dispose()'), 'limpa recursos WebGL ao desmontar');
});

test('Bloco 10: StartScreen é full-bleed com Farol, Nave e StartSky3D respeitando modo Conforto', () => {
  const start = fs.readFileSync('src/components/StartScreen.jsx', 'utf8');
  assert.ok(start.includes('<StartSky3D ativo={ceu3dAtivo} />'));
  assert.ok(start.includes('viewBox="-640 0 2560 300"'), 'horizonte contínuo sem cortes laterais');
  assert.ok(start.includes('start-farol'), 'Farol da cidade presente no horizonte');
  assert.ok(start.includes('start-nave-colina'), 'Nave do Órbi presente na colina');
  assert.ok(start.includes('!preferencias?.modoTranquilo'), 'desliga 3D no modo tranquilo');
});
