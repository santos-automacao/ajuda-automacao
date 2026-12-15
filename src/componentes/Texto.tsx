// Todo texto do app passa por aqui: fonte Source Sans 3, cor e tamanho padrão,
// e a letra acompanha o ajuste do celular até 1,3 vez (spec 2026-12-11-visual-novo).
// Comparando com C#: é como um _Layout que define a fonte padrão para todas as views.
import { Platform, Text, type TextProps } from 'react-native';

import { cores, FAMILIA, fonte, LIMITE_LETRA_SISTEMA } from '@/tema';

export function Texto({ style, ...resto }: TextProps) {
  return <Text maxFontSizeMultiplier={LIMITE_LETRA_SISTEMA} {...resto} style={[estiloPadrao, style]} />;
}

/** No site, se a fonte não baixar, cai na fonte do sistema (e não numa letra com serifa). */
const familia = Platform.OS === 'web' ? `${FAMILIA}, system-ui, sans-serif` : FAMILIA;

const estiloPadrao = { fontFamily: familia, fontSize: fonte.texto, color: cores.texto };

/** Estilo dos campos de digitar. 16 px evita o zoom automático do iPhone. */
export const estiloEntrada = { fontFamily: familia, fontSize: 16, color: cores.texto };
