import { Pressable, StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { cores, raio, sombra, TOQUE_MINIMO } from '@/tema';

/** link = só o texto sublinhado, para ações de menos peso (ex.: "Esqueci a senha", "Sair da conta"). */
type Variante = 'primario' | 'secundario' | 'whatsapp' | 'link';

const FUNDO: Record<Variante, string> = {
  primario: cores.primaria,
  secundario: cores.cartao,
  whatsapp: cores.whatsapp,
  link: 'transparent',
};
const FUNDO_PRESSIONADO: Record<Variante, string> = {
  primario: cores.primariaPressionada,
  secundario: cores.cartaoSolido,
  whatsapp: '#116A32',
  link: cores.trilho,
};
const COR_TEXTO: Record<Variante, string> = {
  primario: '#FFFFFF',
  secundario: cores.texto,
  whatsapp: '#FFFFFF',
  link: cores.primaria,
};
const COR_DETALHE: Record<Variante, string> = {
  primario: cores.textoSobreEscuro,
  secundario: cores.textoSuave,
  whatsapp: '#FFFFFF',
  link: cores.textoSuave,
};

interface BotaoProps {
  texto: string;
  onPress: () => void;
  variante?: Variante;
  desabilitado?: boolean;
  detalhe?: string;
  estilo?: StyleProp<ViewStyle>;
  estiloTexto?: StyleProp<TextStyle>;
  rotulo?: string;
  /** Texto encostado à esquerda (ex.: "Continuar projeto anterior" no Início). */
  aEsquerda?: boolean;
}

/**
 * Botão grande. Principal: escuro, pílula. Secundário: cartão de vidro com cantos de 24.
 * Tamanho e cantos podem mudar por tela (ver docs/prototipo/).
 */
export function Botao({ texto, onPress, variante = 'primario', desabilitado, detalhe, estilo, estiloTexto, rotulo, aEsquerda }: BotaoProps) {
  const secundario = variante === 'secundario';
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo ?? (detalhe ? `${texto}. ${detalhe}` : texto)}
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        s.botao,
        secundario && s.secundario,
        aEsquerda && s.aEsquerda,
        { backgroundColor: pressed ? FUNDO_PRESSIONADO[variante] : FUNDO[variante] },
        desabilitado && s.desabilitado,
        estilo,
      ]}>
      <Text
        style={[
          s.texto,
          secundario && s.textoSecundario,
          variante === 'link' && s.textoLink,
          aEsquerda && s.textoEsquerda,
          { color: desabilitado ? '#FFFFFF' : COR_TEXTO[variante] },
          estiloTexto,
        ]}>
        {texto}
      </Text>
      {detalhe ? (
        <Text style={[s.detalhe, aEsquerda && s.textoEsquerda, { color: desabilitado ? '#FFFFFF' : COR_DETALHE[variante] }]}>
          {detalhe}
        </Text>
      ) : null}
    </Pressable>
  );
}

/** Botão pequeno de contorno fino ("Trocar", "Ver manual"). */
export function BotaoPequeno({ texto, onPress, desabilitado, rotulo }: { texto: string; onPress: () => void; desabilitado?: boolean; rotulo?: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo ?? texto}
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [s.pequeno, pressed && s.pequenoPressionado]}>
      <Text style={[s.pequenoTexto, desabilitado && s.pequenoTextoDesligado]}>{texto}</Text>
    </Pressable>
  );
}

interface OpcaoProps {
  texto: string;
  detalhe?: string;
  selecionado: boolean;
  onPress: () => void;
  desabilitado?: boolean;
}

/** Opção grande de escolha única (respostas do passo 4). */
export function BotaoOpcao({ texto, detalhe, selecionado, onPress, desabilitado }: OpcaoProps) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityLabel={detalhe ? `${texto}. ${detalhe}` : texto}
      accessibilityState={{ checked: selecionado, disabled: !!desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        s.opcao,
        selecionado && s.opcaoSelecionada,
        pressed && !selecionado && s.opcaoPressionada,
        desabilitado && s.opcaoDesabilitada,
      ]}>
      <View style={[s.marca, selecionado && s.marcaSelecionada]} />
      <View style={s.opcaoTextos}>
        <Text style={s.opcaoTexto}>{texto}</Text>
        {detalhe ? <Text style={s.opcaoDetalhe}>{detalhe}</Text> : null}
      </View>
    </Pressable>
  );
}

const s = StyleSheet.create({
  botao: {
    minHeight: TOQUE_MINIMO,
    borderRadius: raio.botao,
    paddingHorizontal: 22,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secundario: { borderRadius: raio.cartao, borderWidth: 1, borderColor: cores.bordaVidro, ...sombra },
  aEsquerda: { alignItems: 'flex-start' },
  desabilitado: { backgroundColor: cores.desabilitado, borderColor: cores.desabilitado },
  texto: { fontSize: 18, fontWeight: '800', textAlign: 'center' },
  textoLink: { fontWeight: '700', textDecorationLine: 'underline' },
  textoSecundario: { fontSize: 17 },
  textoEsquerda: { textAlign: 'left' },
  detalhe: { fontSize: 14, fontWeight: '600', textAlign: 'center' },
  pequeno: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: cores.bordaControle,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
  pequenoPressionado: { backgroundColor: cores.cartaoSolido },
  pequenoTexto: { fontSize: 15, fontWeight: '700', color: cores.texto },
  pequenoTextoDesligado: { color: cores.textoSuave },
  opcao: {
    minHeight: 62,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: cores.blocoVazio,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: cores.bordaVidro,
    paddingHorizontal: 18,
    paddingVertical: 10,
  },
  opcaoSelecionada: { borderColor: cores.primaria, backgroundColor: cores.cartaoSolido },
  opcaoPressionada: { backgroundColor: cores.cartaoSolido },
  opcaoDesabilitada: { opacity: 0.5 },
  marca: { width: 28, height: 28, borderRadius: 14, borderWidth: 2, borderColor: cores.primaria },
  marcaSelecionada: { backgroundColor: cores.primaria },
  opcaoTextos: { flex: 1 },
  opcaoTexto: { fontSize: 18, fontWeight: '700', color: cores.texto },
  opcaoDetalhe: { fontSize: 14, color: cores.textoSuave, marginTop: 2 },
});
