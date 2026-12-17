// Passo 1 — tipo de imóvel. Só Casa está ativa no MVP.
// Referência: docs/prototipo/1-imovel.html
import { Redirect } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { Grade, Selo } from '@/componentes/Blocos';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { catalogo } from '@/dados/catalogo';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { useApp, useMarcarTela } from '@/estado/projeto';
import { irPara, voltarOu } from '@/logica/navegar';
import { cores, fonte, peso, raio, sombra } from '@/tema';

export default function TelaImovel() {
  const { estado, dispatch } = useApp();
  useMarcarTela('/projeto/imovel');
  const projeto = estado.projeto;

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;

  const escolher = (id: string) => {
    dispatch({ tipo: 'imovel', imovel: id });
    irPara('/projeto/comodos');
  };

  return (
    <Tela
      passo={1}
      titulo="Qual é o imóvel?"
      subtitulo="Toque no desenho."
      voltar={() => voltarOu('/')}
      continuar={() => irPara('/projeto/comodos')}
      podeContinuar={!!projeto.imovel}
      motivo="Escolha o tipo de imóvel.">
      <Grade>
        {catalogo.imoveis.map((imovel) => {
          const ativo = imovel.situacao.startsWith('Ativo');
          const selecionado = projeto.imovel === imovel.id;
          return (
            <Pressable
              key={imovel.id}
              disabled={!ativo}
              onPress={() => escolher(imovel.id)}
              accessibilityRole="button"
              accessibilityLabel={ativo ? imovel.nome : `${imovel.nome}, em breve`}
              accessibilityState={{ disabled: !ativo, selected: selecionado }}
              style={({ pressed }) => [s.cartao, selecionado && s.selecionado, pressed && s.pressionado, !ativo && s.inativo]}>
              <Ilustracao nome={`imovel_${imovel.id}` as NomeIlustracao} tamanho={76} />
              <View style={s.textos}>
                <Texto style={s.nome}>{imovel.nome}</Texto>
                {!ativo ? <Selo texto="Em breve" cor="info" /> : null}
                {ativo ? <Texto style={s.detalhe}>{selecionado ? 'Selecionado' : 'Toque para escolher'}</Texto> : null}
              </View>
              {selecionado ? (
                <View style={s.marca}>
                  <Svg width={16} height={16} viewBox="0 0 24 24" fill="none">
                    <Path d="M5 12l5 5 9-10" stroke="#FFFFFF" strokeWidth={3.5} strokeLinecap="round" strokeLinejoin="round" />
                  </Svg>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </Grade>
    </Tela>
  );
}

const s = StyleSheet.create({
  cartao: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    backgroundColor: cores.cartao,
    borderRadius: raio.cartao,
    borderWidth: 1,
    borderColor: cores.borda,
    paddingVertical: 16,
    paddingHorizontal: 18,
    ...sombra,
  },
  selecionado: { borderWidth: 2, borderColor: cores.primaria, backgroundColor: cores.cartao },
  pressionado: { backgroundColor: cores.cartao },
  inativo: { opacity: 0.75 },
  textos: { flex: 1, gap: 6, alignItems: 'flex-start' },
  nome: { fontSize: fonte.pergunta, fontWeight: peso.forte, color: cores.texto },
  detalhe: { fontSize: fonte.texto, fontWeight: peso.medio, color: cores.textoSuave },
  marca: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
