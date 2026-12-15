// Blocos de apoio: grade responsiva, avisos, cartões, campos de texto e de valor.
import { Children, isValidElement, useState, type ReactNode } from 'react';
import { Pressable, StyleSheet, Text, TextInput, useWindowDimensions, View, type StyleProp, type ViewStyle } from 'react-native';

import type { NomeIlustracao } from '@/dados/ilustracoes';
import { formatarNumero, lerReais } from '@/logica/dinheiro';
import { formatarTelefone, telefoneAoDigitar } from '@/logica/telefone';
import { cores, LARGURA_DUAS_COLUNAS, LIMITE_LETRA_SISTEMA, raio, sombra } from '@/tema';

import { Ilustracao } from './Ilustracao';
import { estiloEntrada } from './Texto';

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
    <Text style={s.tituloSecao} accessibilityRole="header">
      {children}
    </Text>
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

export function Aviso({ titulo, itens, nivel = 'atencao', ilustracao, children }: AvisoProps) {
  const estilo = nivel === 'atencao' ? s.atencao : nivel === 'sucesso' ? s.sucesso : s.info;
  const corTitulo = nivel === 'atencao' ? s.tituloAtencao : nivel === 'sucesso' ? s.tituloSucesso : null;
  const corTexto = nivel === 'atencao' ? s.textoAtencao : nivel === 'sucesso' ? s.textoSucesso : null;
  return (
    <View style={[s.aviso, estilo]} accessibilityRole="summary">
      {ilustracao ? <Ilustracao nome={ilustracao} tamanho={44} /> : null}
      <View style={s.avisoCorpo}>
        {titulo ? <Text style={[s.avisoTitulo, corTitulo]}>{titulo}</Text> : null}
        {itens?.map((item) => (
          <Text key={item} style={[s.avisoTexto, corTexto]}>
            {item}
          </Text>
        ))}
        {children}
      </View>
    </View>
  );
}

export function Selo({ texto, cor = 'atencao' }: { texto: string; cor?: 'atencao' | 'sucesso' | 'info' }) {
  const estilo = cor === 'atencao' ? s.seloAtencao : cor === 'sucesso' ? s.seloSucesso : s.seloInfo;
  const corTexto = cor === 'atencao' ? s.seloTextoAtencao : cor === 'sucesso' ? s.seloTextoSucesso : s.seloTextoInfo;
  return (
    <View style={[s.selo, estilo]}>
      <Text style={[s.seloTexto, corTexto]}>{texto}</Text>
    </View>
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
  return (
    <View style={s.campo}>
      <Text style={s.rotulo}>{rotulo}</Text>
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
          accessibilityLabel={rotulo}
          style={[s.entrada, s.entradaFlex]}
        />
        {ehSenha ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={mostrar ? 'Esconder a senha' : 'Mostrar a senha'}
            onPress={() => setMostrar(!mostrar)}
            style={({ pressed }) => [s.olho, pressed && s.olhoPressionado]}>
            <Text style={s.olhoTexto}>{mostrar ? '🙈 Esconder' : '👁 Mostrar'}</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

/** Campo de dinheiro: aceita "80", "80,50" ou "1.200,00". Ocupa a largura que sobrar. */
export function CampoValor({ valor, onMudar, rotulo }: { valor: number | null; onMudar: (v: number | null) => void; rotulo: string }) {
  const [texto, setTexto] = useState(valor !== null ? formatarNumero(valor) : '');
  return (
    <View style={s.valorCaixa}>
      <Text style={s.prefixo}>R$</Text>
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
    borderWidth: 1,
    borderColor: cores.borda,
    padding: 16,
    gap: 12,
    flexGrow: 1,
    ...sombra,
  },
  tituloSecao: { fontSize: 15, fontWeight: '800', color: cores.textoSuave, paddingHorizontal: 4 },
  aviso: { flexDirection: 'row', gap: 12, borderRadius: raio.cartao, borderWidth: 2, padding: 14 },
  avisoCorpo: { flex: 1, gap: 4 },
  atencao: { backgroundColor: cores.atencaoFundo, borderColor: cores.atencaoBorda },
  info: { backgroundColor: cores.infoFundo, borderColor: cores.infoBorda },
  sucesso: { backgroundColor: cores.sucessoClaro, borderColor: '#9BD3AE' },
  avisoTitulo: { fontSize: 16, fontWeight: '800', color: cores.texto },
  tituloAtencao: { color: cores.atencaoTexto },
  tituloSucesso: { color: cores.sucessoTextoForte },
  avisoTexto: { fontSize: 14, lineHeight: 20, color: cores.texto },
  textoAtencao: { color: cores.atencaoCorpo },
  textoSucesso: { color: cores.sucessoTextoForte },
  selo: { borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4, alignSelf: 'flex-start' },
  seloAtencao: { backgroundColor: cores.seloAtencaoFundo },
  seloSucesso: { backgroundColor: cores.sucessoClaro },
  seloInfo: { backgroundColor: cores.seloInfoFundo },
  seloTexto: { fontSize: 13, fontWeight: '700' },
  seloTextoAtencao: { color: cores.seloAtencaoTexto },
  seloTextoSucesso: { color: cores.sucessoTexto },
  seloTextoInfo: { color: cores.seloInfoTexto },
  campo: { gap: 6 },
  rotulo: { fontSize: 14, fontWeight: '700', color: cores.textoSuave },
  entrada: {
    height: 54,
    borderWidth: 1,
    borderColor: cores.bordaControle,
    borderRadius: raio.campo,
    paddingHorizontal: 14,
    ...estiloEntrada,
    backgroundColor: cores.campo,
  },
  linhaEntrada: { flexDirection: 'row', gap: 8 },
  entradaFlex: { flex: 1, minWidth: 0 },
  olho: {
    minHeight: 54,
    borderWidth: 1,
    borderColor: cores.bordaControle,
    borderRadius: raio.campo,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: cores.campo,
  },
  olhoPressionado: { backgroundColor: cores.trilho },
  olhoTexto: { fontSize: 16, fontWeight: '700', color: cores.primaria },
  valorCaixa: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 50,
    borderWidth: 1,
    borderColor: cores.bordaControle,
    borderRadius: raio.campo,
    backgroundColor: cores.campo,
    paddingHorizontal: 12,
  },
  prefixo: { fontSize: 14, fontWeight: '800', color: cores.textoSuave },
  valorEntrada: { flex: 1, minWidth: 0, height: 48, padding: 0, ...estiloEntrada, fontWeight: '700' },
});
