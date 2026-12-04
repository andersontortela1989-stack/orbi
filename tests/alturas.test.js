import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Y_BORDA_RUA,
  Y_ASFALTO,
  Y_LINHAS,
  Y_MARCA_PNEU,
} from '../src/city/alturas.js';

test('alturas de superficie mantem ordem crescente: borda < asfalto < linhas < marca', () => {
  assert.ok(Y_BORDA_RUA < Y_ASFALTO);
  assert.ok(Y_ASFALTO < Y_LINHAS);
  assert.ok(Y_LINHAS < Y_MARCA_PNEU);
});
