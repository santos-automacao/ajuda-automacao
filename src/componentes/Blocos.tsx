// Blocos de apoio: grade responsiva, avisos, cartões, campos de texto e de valor.
import { Children, isValidElement, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, TextInput, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { Easing, FadeOut, Keyframe, ReduceMotion } from 'react-native-reanimated';

import type { NomeIlustracao } from '@/dados/ilustracoes';
import { formatarNumero, lerReais } from '@/logica/dinheiro';
import { formatarTelefone, telefoneAoDigitar } from '@/logica/telefone';
import { cores, espaco, fonte, LARGURA_DUAS_COLUNAS, LIMITE_LETRA_SISTEMA, movimento, peso, raio, sombra } from '@/tema';

import { Ilustracao } from './Ilustracao';
import { Icone, type NomeIcone } from './Icone';
import { estiloEntrada, Texto } from './Texto';

/** Uma coluna no celular, duas no notebook. */
export function Grade({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const duasColunas = width >= LARGURA_DUAS_COLUNAS;
  return (
    <View style={s.grade}>
      {Children.toArray(children).map((filho, i) => (
        <View key={isValidElement(filho) && filho.key !== null ? filho.key : i} style={duasColunas ? s.metade : s.inteira}>
          {filho}
        </View>
      ))}
    </View>
  );
}

/**
 * Blocos lado a lado (cômodos e itens): 2 colunas no celular, 3 no tablet e notebook,
 * 10 px entre eles. Blocos da mesma linha ficam com a mesma altura.
 */
export function GradeBlocos({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const colunas = width >= 600 ? 3 : 2;
  const filhos = Children.toArray(children);
  const linhas: ReactNode[][] = [];
  for (let i = 0; i < filhos.length; i += colunas) linhas.push(filhos.slice(i, i + colunas));
  return (
    <View style={s.gradeBlocos}>
      {linhas.map((linha, l) => (
        <View key={l} style={s.gradeLinha}>
          {Array.from({ length: colunas }, (_, c) => {
            const filho = linha[c];
            const chave = isValidElement(filho) && filho.key !== null ? filho.key : `${l}-${c}`;
            return (
              <View key={chave} style={s.gradeCelula}>
                {filho ?? null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

export function Cartao({ children, estilo }: { children: ReactNode; estilo?: StyleProp<ViewStyle> }) {
  return <View style={[s.cartao, estilo]}>{children}</View>;
}

/** Nome pequeno no alto do cartão ("Você", "Cliente", "Serviços adicionais"). */
export function TituloSecao({ children }: { children: ReactNode }) {
  return (
    <Texto style={s.tituloSecao} accessibilityRole="header">
      {children}
    </Texto>
  );
}

interface AvisoProps {
  titulo?: string;
  itens?: string[];
  nivel?: 'atencao' | 'info' | 'sucesso';
  /** Desenho à esquerda (ex.: q_quadro no aviso de atenção elétrica). */
  ilustracao?: NomeIlustracao;
  children?: ReactNode;
}

// Aviso entra subindo 4 px com fade e sai só com fade.
const ENTRADA_AVISO = new Keyframe({
  0: { opacity: 0, transform: [{ translateY: 4 }] },
  100: { opacity: 1, transform: [{ translateY: 0 }], easing: Easing.bezier(...movimento.curvaSaida) },
})
  .duration(movimento.aviso)
  .reduceMotion(ReduceMotion.System);
const SAIDA_AVISO = FadeOut.duration(movimento.rapido).reduceMotion(ReduceMotion.System);

export function Aviso({ titulo, itens, nivel = 'atencao', ilustracao, children }: AvisoProps) {
  const estilo = nivel === 'atencao' ? s.atencao : nivel === 'sucesso' ? s.sucesso : s.info;
  const corTitulo = nivel === 'atencao' ? s.tituloAtencao : nivel === 'sucesso' ? s.tituloSucesso : null;
  const corTexto = nivel === 'atencao' ? s.textoAtencao : nivel === 'sucesso' ? s.textoSucesso : null;
  return (
    <Animated.View entering={ENTRADA_AVISO} exiting={SAIDA_AVISO} style={[s.aviso, estilo]} accessibilityRole="summary">
      {ilustracao ? <Ilustracao nome={ilustracao} tamanho={44} /> : null}
      <View style={s.avisoCorpo}>
        {titulo ? <Texto style={[s.avisoTitulo, corTitulo]}>{titulo}</Texto> : null}
        {itens?.map((item) => (
          <Texto key={item} style={[s.avisoTexto, corTexto]}>
            {item}
          </Texto>
        ))}
        {children}
      </View>
    </Animated.View>
  );
}

export function Selo({ texto, cor = 'atencao' }: { texto: string; cor?: 'atencao' | 'sucesso' | 'info' }) {
  const estilo = cor === 'atencao' ? s.seloAtencao : cor === 'sucesso' ? s.seloSucesso : s.seloInfo;
  const corTexto = cor === 'atencao' ? s.seloTextoAtencao : cor === 'sucesso' ? s.seloTextoSucesso : s.seloTextoInfo;
  return (
    <View style={[s.selo, estilo]}>
      <Texto style={[s.seloTexto, corTexto]}>{texto}</Texto>
    </View>
  );
}

interface LinhaMenuProps {
  icone: NomeIcone;
  texto: string;
  detalhe?: string;
  onPress: () => void;
  /** Ação que tira algo (ex.: "Sair da conta"): texto e ícone vermelhos. */
  perigo?: boolean;
}

/** Linha de menu: ícone, texto (e detalhe) e seta › (Minha conta). */
export function LinhaMenu({ icone, texto, detalhe, onPress, perigo }: LinhaMenuProps) {
  const cor = perigo ? cores.perigo : cores.texto;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={detalhe ? `${texto}. ${detalhe}` : texto}
      onPress={onPress}
      style={({ pressed }) => [s.linhaMenu, pressed && s.linhaMenuPressionada]}>
      <Icone nome={icone} cor={perigo ? cores.perigo : cores.textoSuave} />
      <View style={s.linhaMenuTextos}>
        <Texto style={[s.linhaMenuTexto, { color: cor }]}>{texto}</Texto>
        {detalhe ? <Texto style={s.linhaMenuDetalhe}>{detalhe}</Texto> : null}
      </View>
      {perigo ? null : <Icone nome="seta" tamanho={20} />}
    </Pressable>
  );
}

interface CampoTextoProps {
  rotulo: string;
  valor: string;
  onMudar: (texto: string) => void;
  /** "senha-nova" = criar conta ou trocar senha (o celular oferece guardar a senha). */
  tipo?: 'nome' | 'telefone' | 'email' | 'senha' | 'senha-nova';
  placeholder?: string;
  /** Tecla "Entrar/OK" do teclado. */
  onConfirmar?: () => void;
}

const TECLADO = { nome: 'default', telefone: 'phone-pad', email: 'email-address', senha: 'default', 'senha-nova': 'default' } as const;
const PREENCHER = { nome: 'name', telefone: 'tel', email: 'email', senha: 'current-password', 'senha-nova': 'new-password' } as const;

export function CampoTexto({ rotulo, valor, onMudar, tipo = 'nome', placeholder, onConfirmar }: CampoTextoProps) {
  const ehSenha = tipo === 'senha' || tipo === 'senha-nova';
  const [mostrar, setMostrar] = useState(false);
  const [foco, setFoco] = useState(false);
  return (
    <View style={s.campo}>
      <Texto style={s.rotulo}>{rotulo}</Texto>
      <View style={s.linhaEntrada}>
        <TextInput
          maxFontSizeMultiplier={LIMITE_LETRA_SISTEMA}
          value={tipo === 'telefone' ? formatarTelefone(valor) : valor}
          onChangeText={tipo === 'telefone' ? (texto) => onMudar(telefoneAoDigitar(formatarTelefone(valor), texto)) : onMudar}
          placeholder={placeholder}
          placeholderTextColor={cores.desabilitado}
          keyboardType={TECLADO[tipo]}
          autoCapitalize={tipo === 'nome' ? 'words' : 'none'}
          autoCorrect={tipo === 'nome'}
          autoComplete={PREENCHER[tipo]}
          secureTextEntry={ehSenha && !mostrar}
          onSubmitEditing={onConfirmar}
          onFocus={() => setFoco(true)}
          onBlur={() => setFoco(false)}
          accessibilityLabel={rotulo}
          style={[s.entrada, s.entradaFlex, foco && s.focado]}
        />
        {ehSenha ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mostrar ? 'Esconder a senha' : 'Mostrar a senha'}
            onPress={() => setMostrar(!mostrar)}
            style={({ pressed }) => [s.olho, pressed && s.olhoPressionado]}>
            <Icone nome="olho" tamanho={20} cor={cores.primaria} />
            <Texto style={s.olhoTexto}>{mostrar ? 'Esconder' : 'Mostrar'}</Texto>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** Campo de dinheiro: aceita "80", "80,50" ou "1.200,00". Ocupa a largura que sobrar. */
export function CampoValor({ valor, onMudar, rotulo }: { valor: number | null; onMudar: (v: number | null) => void; rotulo: string }) {
  const [texto, setTexto] = useState(valor !== null ? formatarNumero(valor) : '');
  const [foco, setFoco] = useState(false);
  return (
    <View style={[s.valorCaixa, foco && s.focado]}>
      <Texto style={s.prefixo}>R$</Texto>
      <TextInput
        maxFontSizeMultiplier={LIMITE_LETRA_SISTEMA}
        value={texto}
        onChangeText={(t) => {
          setTexto(t);
          onMudar(lerReais(t));
        }}
        placeholder="0,00"
        placeholderTextColor={cores.desabilitado}
        keyboardType="decimal-pad"
        accessibilityLabel={rotulo}
        onFocus={() => setFoco(true)}
        onBlur={() => setFoco(false)}
        style={s.valorEntrada}
      />
    </View>
  );
}

const s = StyleSheet.create({
  grade: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  metade: { flexBasis: '48%', flexGrow: 1 },
  inteira: { width: '100%' },
  gradeBlocos: { gap: 10 },
  gradeLinha: { flexDirection: 'row', gap: 10 },
  gradeCelula: { flex: 1, minWidth: 0 },
  cartao: {
    backgroundColor: cores.cartao,
    borderRadius: raio.cartao,
    padding: espaco.dentroCartao,
    gap: espaco.entreCartoes,
    flexGrow: 1,
    ...sombra,
  },
  tituloSecao: { fontSize: fonte.detalhe, fontWeight: peso.medio, color: cores.textoSuave, paddingHorizontal: 4 },
  aviso: { flexDirection: 'row', gap: 12, borderRadius: raio.cartao, borderWidth: 1, padding: 14 },
  avisoCorpo: { flex: 1, gap: 4 },
  atencao: { backgroundColor: cores.atencaoFundo, borderColor: cores.atencaoBorda },
  info: { backgroundColor: cores.infoFundo, borderColor: cores.infoBorda },
  sucesso: { backgroundColor: cores.sucessoClaro, borderColor: cores.sucessoBorda },
  avisoTitulo: { fontWeight: peso.forte },
  tituloAtencao: { color: cores.atencaoTexto },
  tituloSucesso: { color: cores.sucessoTextoForte },
  avisoTexto: { lineHeight: 21 },
  textoAtencao: { color: cores.atencaoCorpo },
  textoSucesso: { color: cores.sucessoTextoForte },
  selo: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  seloAtencao: { backgroundColor: cores.seloAtencaoFundo },
  seloSucesso: { backgroundColor: cores.sucessoClaro },
  seloInfo: { backgroundColor: cores.seloInfoFundo },
  seloTexto: { fontSize: fonte.detalhe, fontWeight: peso.medio },
  seloTextoAtencao: { color: cores.seloAtencaoTexto },
  seloTextoSucesso: { color: cores.sucessoTexto },
  seloTextoInfo: { color: cores.seloInfoTexto },
  linhaMenu: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: espaco.dentroCartao,
    paddingVertical: 10,
    backgroundColor: cores.cartao,
  },
  linhaMenuPressionada: { backgroundColor: cores.trilho },
  linhaMenuTextos: { flex: 1 },
  linhaMenuTexto: { fontSize: fonte.botao, fontWeight: peso.medio },
  linhaMenuDetalhe: { fontSize: fonte.detalhe, color: cores.textoSuave, marginTop: 1 },
  campo: { gap: 6 },
  rotulo: { fontSize: fonte.detalhe, fontWeight: peso.medio, color: cores.textoSuave },
  entrada: {
    minHeight: 52,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.campo,
    paddingHorizontal: 14,
    ...estiloEntrada,
    outlineWidth: 0,
    backgroundColor: cores.campo,
  },
  linhaEntrada: { flexDirection: 'row', gap: 8 },
  /** Campo onde está o cursor: borda azul no lugar do contorno quadrado do navegador. */
  focado: { borderColor: cores.primaria },
  entradaFlex: { flex: 1, minWidth: 0 },
  olho: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.campo,
    paddingHorizontal: 12,
    backgroundColor: cores.campo,
  },
  olhoPressionado: { backgroundColor: cores.trilho },
  olhoTexto: { fontWeight: peso.medio, color: cores.primaria },
  valorCaixa: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 50,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: raio.campo,
    backgroundColor: cores.campo,
    paddingHorizontal: 12,
  },
  prefixo: { fontSize: fonte.detalhe, fontWeight: peso.forte, color: cores.textoSuave },
  valorEntrada: { flex: 1, minWidth: 0, minHeight: 48, padding: 0, ...estiloEntrada, fontWeight: peso.forte, outlineWidth: 0 },
});
