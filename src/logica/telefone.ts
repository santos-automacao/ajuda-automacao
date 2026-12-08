// Telefone brasileiro formatado enquanto o eletricista digita: (16) 99999-9999.
// Celular tem 11 números (DDD + 9 dígitos); fixo, 10 (DDD + 8 dígitos).

/** Só os números (até 11). Tira o "+55" de quem cola o número com o código do país. */
export function soNumeros(texto: string): string {
  let numeros = texto.replace(/\D/g, '');
  if (numeros.length > 11 && numeros.startsWith('55')) numeros = numeros.slice(2);
  return numeros.slice(0, 11);
}

/** "16999990000" → "(16) 99999-0000". Aceita número pela metade: "169" → "(16) 9". */
export function formatarTelefone(texto: string): string {
  const n = soNumeros(texto);
  if (n.length === 0) return '';
  if (n.length <= 2) return `(${n}`;
  const ddd = n.slice(0, 2);
  const resto = n.slice(2);
  if (resto.length <= 4) return `(${ddd}) ${resto}`;
  // Fixo (8 dígitos) quebra em 4-4; celular (9 dígitos) em 5-4.
  const corte = resto.length <= 8 ? 4 : 5;
  return `(${ddd}) ${resto.slice(0, corte)}-${resto.slice(corte)}`;
}

/**
 * O que fica no campo depois de uma tecla. Se a pessoa apagou só um sinal ( ")", " " ou "-" ),
 * apaga também o número antes dele; senão o sinal voltaria na hora e o campo pareceria travado.
 */
export function telefoneAoDigitar(anterior: string, digitado: string): string {
  let numeros = soNumeros(digitado);
  if (digitado.length < anterior.length && numeros === soNumeros(anterior)) numeros = numeros.slice(0, -1);
  return formatarTelefone(numeros);
}
