import { StyleSheet, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';

import { cores, fonte, peso, raio, sombra, TOQUE_MINIMO, TOQUE_PEQUENO } from '@/tema';

import { Texto } from './Texto';
import { Tocavel } from './Tocavel';

/** link = só o texto azul, para ações de menos peso (ex.: "Esqueci a senha"). */
type Variante = 'primario' | 'secundario' | 'whatsapp' | 'link';

const FUNDO: Record<Variante, string> = {
  primario: cores.primaria,
  secundario: cores.cartao,
  whatsapp: cores.whatsapp,
  link: 'transparent',
};
const FUNDO_PRESSIONADO: Record<Variante, string> = {
  primario: cores.primariaPressionada,
  secundario: cores.trilho,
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

/** Botão grande. Principal: azul, pílula, 60 px de altura. Secundário: branco com contorno. */
export function Botao({ texto, onPress, variante = 'primario', desabilitado, detalhe, estilo, estiloTexto, rotulo, aEsquerda }: BotaoProps) {
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={rotulo ?? (detalhe ? `${texto}. ${detalhe}` : texto)}
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [
        s.botao,
        variante === 'secundario' && s.secundario,
        variante === 'link' && s.link,
        aEsquerda && s.aEsquerda,
        { backgroundColor: pressed ? FUNDO_PRESSIONADO[variante] : FUNDO[variante] },
        desabilitado && s.desabilitado,
        estilo,
      ]}>
      <Texto
        style={[
          s.texto,
          variante !== 'primario' && variante !== 'whatsapp' && s.textoMedio,
          aEsquerda && s.textoEsquerda,
          { color: desabilitado ? cores.desabilitadoTexto : COR_TEXTO[variante] },
          estiloTexto,
        ]}>
        {texto}
      </Texto>
      {detalhe ? (
        <Texto style={[s.detalhe, aEsquerda && s.textoEsquerda, { color: desabilitado ? cores.desabilitadoTexto : COR_DETALHE[variante] }]}>
          {detalhe}
        </Texto>
      ) : null}
    </Tocavel>
  );
}

/** Botão pequeno de contorno fino ("Trocar", "Ver manual"). */
export function BotaoPequeno({ texto, onPress, desabilitado, rotulo }: { texto: string; onPress: () => void; desabilitado?: boolean; rotulo?: string }) {
  return (
    <Tocavel
      accessibilityRole="button"
      accessibilityLabel={rotulo ?? texto}
      accessibilityState={{ disabled: !!desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      style={({ pressed }) => [s.pequeno, pressed && s.pequenoPressionado]}>
      <Texto style={[s.pequenoTexto, desabilitado && s.pequenoTextoDesligado]}>{texto}</Texto>
    </Tocavel>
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
    <Tocavel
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
      <View style={[s.marca, selecionado && s.marcaSelecionada]}>{selecionado ? <View style={s.marcaMiolo} /> : null}</View>
      <View style={s.opcaoTextos}>
        <Texto style={s.opcaoTexto}>{texto}</Texto>
        {detalhe ? <Texto style={s.opcaoDetalhe}>{detalhe}</Texto> : null}
      </View>
    </Tocavel>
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
  secundario: { borderRadius: raio.cartao, borderWidth: 1, borderColor: cores.borda, ...sombra },
  link: { minHeight: TOQUE_PEQUENO, paddingVertical: 6 },
  aEsquerda: { alignItems: 'flex-start' },
  desabilitado: { backgroundColor: cores.desabilitadoFundo, borderColor: cores.desabilitadoFundo },
  texto: { fontSize: fonte.botao, fontWeight: peso.forte, textAlign: 'center' },
  textoMedio: { fontWeight: peso.medio },
  textoEsquerda: { textAlign: 'left' },
  detalhe: { fontSize: fonte.detalhe, textAlign: 'center', marginTop: 2 },
  pequeno: {
    minHeight: TOQUE_PEQUENO,
    justifyContent: 'center',
    paddingHorizontal: 16,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: cores.bordaControle,
    backgroundColor: cores.cartao,
  },
  pequenoPressionado: { backgroundColor: cores.trilho },
  pequenoTexto: { fontSize: fonte.texto, fontWeight: peso.medio, color: cores.primaria },
  pequenoTextoDesligado: { color: cores.textoSuave },
  opcao: {
    minHeight: TOQUE_MINIMO,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    backgroundColor: cores.cartao,
    borderRadius: raio.cartao,
    borderWidth: 1.5,
    borderColor: cores.borda,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  opcaoSelecionada: { borderColor: cores.primaria, borderWidth: 2, backgroundColor: cores.primariaClara },
  opcaoPressionada: { backgroundColor: cores.trilho },
  opcaoDesabilitada: { opacity: 0.5 },
  marca: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: cores.bordaControle, alignItems: 'center', justifyContent: 'center' },
  marcaSelecionada: { borderColor: cores.primaria },
  marcaMiolo: { width: 12, height: 12, borderRadius: 6, backgroundColor: cores.primaria },
  opcaoTextos: { flex: 1 },
  opcaoTexto: { fontSize: fonte.botao, fontWeight: peso.medio },
  opcaoDetalhe: { fontSize: fonte.detalhe, color: cores.textoSuave, marginTop: 2 },
});
