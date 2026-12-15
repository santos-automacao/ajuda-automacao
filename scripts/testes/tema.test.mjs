// Testes das medidas do visual (spec 2026-12-11-visual-novo). Rodar: npm run testes
import assert from 'node:assert/strict';
import { test } from 'node:test';

import * as tema from '../../src/tema.ts';

test('letra nunca menor que 13 px, só o nome da aba com 12', () => {
  for (const [nome, tamanho] of Object.entries(tema.fonte)) {
    if (nome === 'aba') assert.equal(tamanho, 12);
    else assert.ok(tamanho >= 13, `${nome} = ${tamanho}`);
  }
});

test('áreas de toque: botão 60, mínimo 44, aba 56', () => {
  assert.equal(tema.TOQUE_MINIMO, 60);
  assert.ok(tema.TOQUE_PEQUENO >= 44);
  assert.ok(tema.ALTURA_ABA >= 56);
});

test('nenhum movimento passa de 300 ms', () => {
  for (const nome of ['toque', 'rapido', 'aviso', 'aba', 'progresso']) {
    assert.ok(tema.movimento[nome] <= 300, `${nome} = ${tema.movimento[nome]}`);
  }
});

test('cores do visual claro, sem vidro', () => {
  assert.equal(tema.cores.primaria, '#1565D8');
  assert.equal(tema.cores.fundo, '#F3F4F7');
  for (const [nome, cor] of Object.entries(tema.cores)) {
    assert.ok(!cor.startsWith('rgba(255, 255, 255,'), `${nome} ainda é vidro: ${cor}`);
  }
});
