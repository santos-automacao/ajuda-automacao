import assert from 'node:assert/strict';
import { test } from 'node:test';

import { formatarTelefone, telefoneAoDigitar } from '../../src/logica/telefone.ts';

test('formata o telefone enquanto digita', () => {
  assert.equal(formatarTelefone(''), '');
  assert.equal(formatarTelefone('1'), '(1');
  assert.equal(formatarTelefone('16'), '(16');
  assert.equal(formatarTelefone('169'), '(16) 9');
  assert.equal(formatarTelefone('169999'), '(16) 9999');
  assert.equal(formatarTelefone('1699999'), '(16) 9999-9');
  assert.equal(formatarTelefone('1633334444'), '(16) 3333-4444');
  assert.equal(formatarTelefone('16999990000'), '(16) 99999-0000');
});

test('aceita número colado de qualquer jeito', () => {
  assert.equal(formatarTelefone('+55 16 99999-0000'), '(16) 99999-0000');
  assert.equal(formatarTelefone('16 99999 0000'), '(16) 99999-0000');
  assert.equal(formatarTelefone('169999900001234'), '(16) 99999-0000');
});

test('apagar um sinal apaga o número antes dele', () => {
  // Apagou o ")" ou o "-": some também o último número.
  assert.equal(telefoneAoDigitar('(16) 9', '(16 9'), '(16');
  assert.equal(telefoneAoDigitar('(16) 9999-9', '(16) 99999'), '(16) 9999');
  // Apagou um número normalmente.
  assert.equal(telefoneAoDigitar('(16) 9', '(16) '), '(16');
  assert.equal(telefoneAoDigitar('(16) 9999-9', '(16) 9999-'), '(16) 9999');
  assert.equal(telefoneAoDigitar('(16) 99999-0000', '(16) 99999-000'), '(16) 9999-9000');
});
