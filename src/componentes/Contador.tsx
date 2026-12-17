// Contador − / + e o bloco de contagem usado em Cômodos e Itens:
//   [desenho] / Nome / [ − ] 2 [ + ]
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useReducedMotion } from 'react-native-reanimated';

import type { NomeIlustracao } from '@/dados/ilustracoes';
import { vibrar } from '@/logica/vibrar';
import { cores, fonte, movimento, peso, raio, sombra, TOQUE_PEQUENO } from '@/tema';

import { Ilustracao } from './Ilustracao';
import { Texto } from './Texto';
import { entradaSuave, Tocavel } from './Tocavel';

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
  // Só anima quando o número muda, não ao abrir a tela.
  const [anterior, setAnterior] = useState(valor);
  const [sentido, setSentido] = useState<1 | -1 | 0>(0);
  if (valor !== anterior) {
    setAnterior(valor);
    setSentido(valor > anterior ? 1 : -1);
  }
  const semMovimento = useReducedMotion();
  const mudar = (novo: number) => {
    vibrar('toque');
    onMudar(novo);
  };
  return (
    <View style={[s.contador, espalhado && s.contadorEspalhado]}>
      <BotaoRedondo
        simbolo="−"
        rotulo={`Diminuir ${rotulo}`}
        desabilitado={valor <= minimo}
        onPress={() => mudar(Math.max(minimo, valor - 1))}
      />
      {/* O número novo entra 6 px abaixo (subiu) ou acima (desceu), com fade. */}
      {/* A região que o leitor de tela anuncia fica fixa; só o número de dentro é recriado. */}
      <View accessible accessibilityLabel={`${rotulo}: ${valor}`} accessibilityLiveRegion="polite">
        <Animated.View key={valor} style={sentido && !semMovimento ? entradaSuave(6 * sentido, movimento.rapido) : undefined}>
          <Texto style={s.valor}>{valor}</Texto>
        </Animated.View>
      </View>
      <BotaoRedondo
        simbolo="+"
        principal
        rotulo={`Aumentar ${rotulo}`}
        desabilitado={valor >= maximo}
        onPress={() => mudar(Math.min(maximo, valor + 1))}
      />
    </View>
  );
}

function BotaoRedondo(props: { simbolo: string; rotulo: string; desabilitado: boolean; principal?: boolean; onPress: () => void }) {
  const { simbolo, rotulo, desabilitado, principal, onPress } = props;
  return (
    <Tocavel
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
      <Texto style={[s.simbolo, principal && s.simboloPrincipal]}>{simbolo}</Texto>
    </Tocavel>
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
  const semMovimento = useReducedMotion();
  return (
    <Animated.View style={[s.bloco, valor > 0 && s.blocoAtivo, { transitionProperty: ['borderColor', 'backgroundColor'], transitionDuration: semMovimento ? 0 : movimento.rapido }]}>
      <View style={s.blocoTopo}>
        <Ilustracao nome={ilustracao} tamanho={48} />
        <View style={s.nomeCaixa}>
          <Texto style={s.nome} numberOfLines={2}>
            {nome}
          </Texto>
        </View>
      </View>
      <View style={s.contadorEmbaixo}>
        <Contador valor={valor} onMudar={onMudar} rotulo={nome} espalhado />
      </View>
    </Animated.View>
  );
}

const s = StyleSheet.create({
  contador: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  contadorEspalhado: { justifyContent: 'space-between', gap: 0 },
  valor: { minWidth: 30, textAlign: 'center', fontSize: 20, fontWeight: peso.forte, fontVariant: ['tabular-nums'] },
  redondo: { width: TOQUE_PEQUENO, height: TOQUE_PEQUENO, borderRadius: TOQUE_PEQUENO / 2, alignItems: 'center', justifyContent: 'center' },
  redondoPrincipal: { backgroundColor: cores.primaria },
  redondoPrincipalPressionado: { backgroundColor: cores.primariaPressionada },
  redondoSecundario: { backgroundColor: cores.cartao, borderWidth: 1, borderColor: cores.bordaControle },
  redondoSecundarioPressionado: { backgroundColor: cores.trilho },
  redondoDesabilitado: { opacity: 0.4 },
  simbolo: { fontSize: 22, fontWeight: peso.forte, lineHeight: 24 },
  simboloPrincipal: { color: '#FFFFFF' },
  bloco: {
    flex: 1,
    gap: 10,
    padding: 12,
    backgroundColor: cores.cartao,
    borderRadius: raio.cartao,
    borderWidth: 2,
    borderColor: cores.cartao,
    ...sombra,
  },
  blocoAtivo: { borderColor: cores.primaria, backgroundColor: cores.primariaClara },
  blocoTopo: { alignItems: 'center', gap: 6 },
  nomeCaixa: { minHeight: 40, justifyContent: 'center' },
  nome: { fontSize: fonte.texto, fontWeight: peso.medio, lineHeight: 19, textAlign: 'center' },
  contadorEmbaixo: { marginTop: 'auto' },
});
