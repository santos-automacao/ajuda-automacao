// Testes de Minha conta e da barra de abas. Rodar: npm run testes
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { ABAS, iniciais } from '../../src/logica/conta.ts';

test('iniciais: duas letras do nome antes do @', () => {
  assert.equal(iniciais('gabriel.santos@x.com'), 'GS');
  assert.equal(iniciais('joao@x.com'), 'JO');
  assert.equal(iniciais('ze_carlos99@x.com'), 'ZC');
});

test('iniciais: sem e-mail mostra ?', () => {
  assert.equal(iniciais(''), '?');
});

test('abas na ordem: Início, Meus orçamentos, Minha conta', () => {
  assert.deepEqual(
    ABAS.map((a) => a.titulo),
    ['Início', 'Meus orçamentos', 'Minha conta'],
  );
});
