// Contador − / + e o bloco de contagem usado em Cômodos e Itens:
//   [desenho] / Nome / [ − ] 2 [ + ]
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import type { NomeIlustracao } from '@/dados/ilustracoes';
import { cores, raio, sombra } from '@/tema';

import { Ilustracao } from './Ilustracao';

interface ContadorProps {
  valor: number;
  onMudar: (valor: number) => void;
  rotulo: string;
  minimo?: number;
  maximo?: number;
  /** Botões um pouco menores, para caber no bloco de 2 colunas do celular. */
  compacto?: boolean;
}

export function Contador({ valor, onMudar, rotulo, minimo = 0, maximo = 50, compacto }: ContadorProps) {
  const { width } = useWindowDimensions();
  const tamanho = compacto ? 48 : width < 400 ? 52 : 56;
  return (
    <View style={s.contador}>
      <BotaoRedondo
        simbolo="−"
        tamanho={tamanho}
        rotulo={`Diminuir ${rotulo}`}
        desabilitado={valor <= minimo}
        onPress={() => onMudar(Math.max(minimo, valor - 1))}
      />
      <Text style={s.valor} accessibilityLabel={`${rotulo}: ${valor}`} accessibilityLiveRegion="polite">
        {valor}
      </Text>
      <BotaoRedondo
        simbolo="+"
        tamanho={tamanho}
        principal
        rotulo={`Aumentar ${rotulo}`}
        desabilitado={valor >= maximo}
        onPress={() => onMudar(Math.min(maximo, valor + 1))}
      />
    </View>
  );
}

function BotaoRedondo(props: {
  simbolo: string;
  tamanho: number;
  rotulo: string;
  desabilitado: boolean;
  principal?: boolean;
  onPress: () => void;
}) {
  const { simbolo, tamanho, rotulo, desabilitado, principal, onPress } = props;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={rotulo}
      accessibilityState={{ disabled: desabilitado }}
      disabled={desabilitado}
      onPress={onPress}
      hitSlop={6}
      style={({ pressed }) => [
        s.redondo,
        { width: tamanho, height: tamanho, borderRadius: tamanho / 2 },
        principal ? s.redondoPrincipal : s.redondoSecundario,
        pressed && (principal ? s.redondoPrincipalPressionado : s.redondoSecundarioPressionado),
        desabilitado && s.redondoDesabilitado,
      ]}>
      <Text style={[s.simbolo, { color: principal && !desabilitado ? '#FFFFFF' : desabilitado ? cores.desabilitado : cores.primaria }]}>
        {simbolo}
      </Text>
    </Pressable>
  );
}

interface LinhaProps {
  ilustracao: NomeIlustracao;
  nome: string;
  detalhe?: string;
  valor: number;
  onMudar: (valor: number) => void;
}

/**
 * Bloco de contagem (cômodos e itens): desenho em cima, nome embaixo e o − / +
 * no pé do cartão. Fica em grade de 2 colunas no celular (ver GradeBlocos).
 */
export function LinhaContador({ ilustracao, nome, detalhe, valor, onMudar }: LinhaProps) {
  const { width } = useWindowDimensions();
  const estreito = width < 400;
  return (
    <View style={[s.bloco, valor > 0 && s.blocoAtivo]}>
      <Ilustracao nome={ilustracao} tamanho={estreito ? 60 : 68} />
      <Text style={[s.nome, estreito && s.nomeEstreito]} numberOfLines={2}>
        {nome}
      </Text>
      {detalhe ? (
        <Text style={s.detalhe} numberOfLines={2}>
          {detalhe}
        </Text>
      ) : null}
      <View style={s.contadorEmbaixo}>
        <Contador valor={valor} onMudar={onMudar} rotulo={nome} compacto={estreito} />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  contador: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  valor: { minWidth: 36, textAlign: 'center', fontSize: 26, fontWeight: '800', color: cores.texto },
  redondo: { alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  redondoPrincipal: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  redondoPrincipalPressionado: { backgroundColor: cores.primariaPressionada },
  redondoSecundario: { backgroundColor: cores.cartaoSolido, borderColor: cores.borda },
  redondoSecundarioPressionado: { backgroundColor: cores.fundo },
  redondoDesabilitado: { backgroundColor: 'rgba(255, 255, 255, 0.5)', borderColor: cores.borda },
  simbolo: { fontSize: 30, fontWeight: '700', lineHeight: 34 },
  bloco: {
    alignItems: 'center',
    gap: 6,
    backgroundColor: cores.cartao,
    borderRadius: raio.item,
    borderWidth: 2,
    borderColor: cores.bordaVidro,
    paddingHorizontal: 8,
    paddingTop: 14,
    paddingBottom: 12,
    flexGrow: 1,
    ...sombra,
  },
  blocoAtivo: { borderColor: cores.primaria, backgroundColor: cores.cartaoSolido },
  contadorEmbaixo: { marginTop: 'auto', paddingTop: 4 },
  nome: { fontSize: 18, fontWeight: '800', color: cores.texto, textAlign: 'center', minHeight: 46, lineHeight: 23, textAlignVertical: 'center' },
  nomeEstreito: { fontSize: 17, lineHeight: 22, minHeight: 44 },
  detalhe: { fontSize: 14, color: cores.textoSuave, textAlign: 'center', lineHeight: 19, minHeight: 38 },
});
