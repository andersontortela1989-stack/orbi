import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('Pizza: titulo corrigido sem "PARECE UM" antes de "QUAL FORMATO"', () => {
  const src = fs.readFileSync('src/missions/chegadas-vivas.js', 'utf8');
  assert.doesNotMatch(src, /A FATIA DE PIZZA PARECE UM/);
  assert.match(src, /tituloAntes:\s*'A FATIA DE PIZZA PARECE',[\r\n]+\s*tituloDestaque:\s*'QUAL FORMATO',/);
});

test('CSS: .viva-som--neutro usa inline-block para manter a pilula inteira sem quebrar a borda', () => {
  const css = fs.readFileSync('src/styles.css', 'utf8');
  const bloco = css.match(/\.viva-som--neutro\s*\{([^}]*)\}/);
  assert.ok(bloco, 'regra .viva-som--neutro encontrada');
  assert.match(bloco[1], /display:\s*inline-block;/);
  assert.match(bloco[1], /max-width:\s*100%;/);
});
