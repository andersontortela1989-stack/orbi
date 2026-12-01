import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SHOPPING_LUZES } from '../src/city/detalhes-lugares.js';

test('Bloco 1: TouchControls oculta pedais em Posto e Garagem e textos usam TOQUE', () => {
  const tc = fs.readFileSync('src/components/TouchControls.jsx', 'utf8');
  const posto = fs.readFileSync('src/components/RefuelPanel.jsx', 'utf8');
  const garagem = fs.readFileSync('src/components/GaragemPanel.jsx', 'utf8');

  assert.ok(tc.includes('!TACTIL || !dirigir || modoPainel'));
  assert.ok(posto.includes('TOQUE PARA CONTAR'));
  assert.ok(posto.includes('posto-fechar'));
  assert.ok(garagem.includes('TOQUE NUMA COR'));
});

test('Bloco 1: Shopping iluminado à noite, ACELERA com folga e planeta livre do CONFORTO', () => {
  const shop = fs.readFileSync('src/components/OpenShopping.jsx', 'utf8');
  const css = fs.readFileSync('src/styles.css', 'utf8');

  assert.equal(SHOPPING_LUZES.length, 3);
  assert.ok(shop.includes('iluminacaoNoturna'));
  assert.ok(shop.includes('obterTexturaLuzRadial'));
  assert.ok(css.includes('.tc-go .tc-label'));
  assert.ok(css.includes('left: 224px'));
});
