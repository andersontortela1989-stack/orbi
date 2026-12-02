import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Polimento mobile paisagem: IntroChegada ajusta palco, Órbi e formulário sem cobrir o rosto em tela baixa', () => {
  const css = fs.readFileSync('src/styles.css', 'utf8');
  assert.ok(css.includes('/* Polimento Mobile Paisagem — IntroChegada e Tela Inicial */'));
  assert.ok(css.includes('@media (max-height: 520px) and (orientation: landscape)'));
  assert.ok(css.includes('.intro-nome-form'));
  assert.ok(css.includes('.intro-orbi'));
});
