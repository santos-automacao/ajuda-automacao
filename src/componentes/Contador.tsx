// Contador − / + e o bloco de contagem usado em Cômodos e Itens:
//   [desenho] / Nome / [ − ] 2 [ + ]
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { NomeIlustracao } from '@/dados/ilustracoes';
import { cores, raio, sombraBloco } from '@/tema';

import { Ilustracao } from './Ilustracao';

interface ContadorProps {
  valor: number;
  onMudar: (valor: number) => void;
  rotulo: string;
  minimo?: number;
  maximo?: number;
  /** Ocupa a largura toda, com o número no meio (como no bloco). */
  espalhado?: boolean;
}

export function Contador({ valor, onMudar, rotulo, minimo = 0, maximo = 50, espalhado }: ContadorProps) {
  return (
    <View style={[s.contador, espalhado && s.contadorEspalhado]}>
      <BotaoRedondo
        simbolo="−"
        rotulo={`Diminuir ${rotulo}`}
        desabilitado={valor <= minimo}
        onPress={() => onMudar(Math.max(minimo, valor - 1))}
      />
      <Text style={s.valor} accessibilityLabel={`${rotulo}: ${valor}`} accessibilityLiveRegion="polite">
        {valor}
      </Text>
      <BotaoRedondo
        simbolo="+"
        principal
        rotulo={`Aumentar ${rotulo}`}
        desabilitado={valor >= maximo}
        onPress={() => onMudar(Math.min(maximo, valor + 1))}
      />
    </View>
  );
}

function BotaoRedondo(props: { simbolo: string; rotulo: string; desabilitado: boolean; principal?: boolean; onPress: () => void }) {
  const { simbolo, rotulo, desabilitado, principal, onPress } = props;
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
        principal ? s.redondoPrincipal : s.redondoSecundario,
        pressed && (principal ? s.redondoPrincipalPressionado : s.redondoSecundarioPressionado),
        desabilitado && s.redondoDesabilitado,
      ]}>
      <Text style={[s.simbolo, principal && s.simboloPrincipal]}>{simbolo}</Text>
    </Pressable>
  );
}

interface LinhaProps {
  ilustracao: NomeIlustracao;
  nome: string;
  valor: number;
  onMudar: (valor: number) => void;
}

/**
 * Bloco de contagem (cômodos e itens): desenho em cima, nome embaixo e o − / +
 * no pé do cartão. Fica em grade de 2 colunas no celular (ver GradeBlocos).
 */
export function LinhaContador({ ilustracao, nome, valor, onMudar }: LinhaProps) {
  return (
    <View style={[s.bloco, valor > 0 && s.blocoAtivo]}>
      <View style={s.blocoTopo}>
        <Ilustracao nome={ilustracao} tamanho={58} />
        <View style={s.nomeCaixa}>
          <Text style={s.nome} numberOfLines={2}>
            {nome}
          </Text>
        </View>
      </View>
      <View style={s.contadorEmbaixo}>
        <Contador valor={valor} onMudar={onMudar} rotulo={nome} espalhado />
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  contador: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contadorEspalhado: { justifyContent: 'space-between', gap: 0 },
  valor: { minWidth: 30, textAlign: 'center', fontSize: 22, fontWeight: '800', color: cores.texto },
  redondo: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  redondoPrincipal: { backgroundColor: cores.primaria },
  redondoPrincipalPressionado: { backgroundColor: cores.primariaPressionada },
  redondoSecundario: { backgroundColor: 'rgba(255, 255, 255, 0.8)', borderWidth: 1, borderColor: cores.bordaControle },
  redondoSecundarioPressionado: { backgroundColor: cores.cartaoSolido },
  redondoDesabilitado: { opacity: 0.4 },
  simbolo: { fontSize: 24, fontWeight: '700', lineHeight: 26, color: cores.texto },
  simboloPrincipal: { color: '#FFFFFF' },
  bloco: {
    flex: 1,
    gap: 10,
    padding: 12,
    backgroundColor: cores.blocoVazio,
    borderRadius: raio.item,
    borderWidth: 2,
    borderColor: cores.bordaVidro,
    ...sombraBloco,
  },
  blocoAtivo: { borderColor: cores.primaria, backgroundColor: cores.cartaoSolido },
  blocoTopo: { alignItems: 'center', gap: 6 },
  nomeCaixa: { minHeight: 40, justifyContent: 'center' },
  nome: { fontSize: 16, fontWeight: '800', lineHeight: 19, color: cores.texto, textAlign: 'center' },
  contadorEmbaixo: { marginTop: 'auto' },
});
