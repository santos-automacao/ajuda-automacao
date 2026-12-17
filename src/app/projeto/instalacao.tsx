// Guia de instalação: passo a passo de cada tipo de aparelho desta obra.
// Cada tipo abre e fecha; cada passo é marcado com um toque quando termina.
// Referência: docs/prototipo/8-guia-instalacao.html
import { Redirect } from 'expo-router';
import { useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';

import { BotaoPequeno } from '@/componentes/Botoes';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { marcaModelo, tipoPorId, type TipoAparelho } from '@/dados/catalogo';
import { useApp, useMarcarTela } from '@/estado/projeto';
import { voltarOu } from '@/logica/navegar';
import { recomendar, type Linha } from '@/logica/recomendar';
import { cores, entrelinha, fonte, peso, raio, sombra } from '@/tema';

/** "1. Faça isso. 2. Depois aquilo." → ["Faça isso.", "Depois aquilo."] */
function separarPassos(texto: string): string[] {
  return texto
    .split(/\s*(?=\d+\.\s)/)
    .map((p) => p.replace(/^\d+\.\s*/, '').trim())
    .filter(Boolean);
}

export default function TelaInstalacao() {
  const { estado } = useApp();
  // undefined = o primeiro tipo começa aberto; null = todos fechados.
  const [aberto, setAberto] = useState<string | null | undefined>(undefined);
  const [feitos, setFeitos] = useState<Record<string, boolean>>({});
  useMarcarTela('/projeto/instalacao');
  const projeto = estado.projeto;

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;

  const rec = recomendar(projeto);
  const porTipo = new Map<string, { tipo: TipoAparelho; linhas: Linha[] }>();
  for (const linha of rec.grupos.flatMap((g) => g.linhas)) {
    const tipo = tipoPorId(linha.tipoId);
    if (!tipo) continue;
    const entrada = porTipo.get(tipo.id) ?? { tipo, linhas: [] };
    entrada.linhas.push(linha);
    porTipo.set(tipo.id, entrada);
  }
  const tipos = [...porTipo.values()];
  const abertoAgora = aberto === undefined ? (tipos[0]?.tipo.id ?? null) : aberto;

  return (
    <Tela
      cabecalho="fechar"
      tituloCabecalho="Guia de instalação"
      subtitulo="Toque em cada passo quando terminar."
      voltar={() => voltarOu('/projeto/proposta')}>
      {tipos.map(({ tipo, linhas }) => {
        const quantidade = linhas.reduce((soma, l) => soma + l.quantidade, 0);
        const produtos = [...new Set(linhas.map((l) => (l.produto ? marcaModelo(l.produto) : 'a definir')))];
        const manual = linhas.map((l) => l.produto?.fonte?.split(' | ')[0]).find((url) => url?.startsWith('http'));
        const passos = separarPassos(tipo.passos);
        const prontos = passos.filter((_, i) => feitos[`${tipo.id}-${i}`]).length;
        const estaAberto = abertoAgora === tipo.id;
        return (
          <View key={tipo.id} style={[s.cartao, estaAberto && s.cartaoAberto]}>
            <Pressable
              onPress={() => setAberto(estaAberto ? null : tipo.id)}
              accessibilityRole="button"
              accessibilityState={{ expanded: estaAberto }}
              style={s.cabeca}>
              <Ilustracao nome={linhas[0].ilustracao} tamanho={52} />
              <View style={s.cabecaTextos}>
                <Texto style={s.nome} accessibilityRole="header">
                  {tipo.nome}
                </Texto>
                <Texto style={s.resumo}>
                  {prontos} de {passos.length} passos. {quantidade} un., {produtos.join(', ')}
                </Texto>
              </View>
              <Texto style={s.seta}>{estaAberto ? '−' : '+'}</Texto>
            </Pressable>

            {estaAberto ? (
              <View style={s.corpo}>
                <View style={s.cuidados}>
                  <Ilustracao nome={/neutro/i.test(tipo.cuidados) ? 'q_neutro' : 'q_quadro'} tamanho={30} />
                  <Texto style={s.cuidadosTexto}>{tipo.cuidados}</Texto>
                </View>
                {passos.map((passo, i) => {
                  const chave = `${tipo.id}-${i}`;
                  const ok = !!feitos[chave];
                  return (
                    <Pressable
                      key={chave}
                      onPress={() => setFeitos({ ...feitos, [chave]: !ok })}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: ok }}
                      style={[s.passo, ok && s.passoFeito]}>
                      <View style={[s.bola, ok && s.bolaFeita]}>
                        <Texto style={s.bolaTexto}>{ok ? '✓' : i + 1}</Texto>
                      </View>
                      <Texto style={s.passoTexto}>{passo}</Texto>
                    </Pressable>
                  );
                })}
                {manual ? <BotaoPequeno texto="Ver manual do fabricante ↗" onPress={() => Linking.openURL(manual)} /> : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </Tela>
  );
}

const s = StyleSheet.create({
  cartao: {
    borderRadius: raio.cartao,
    borderWidth: 2,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
    overflow: 'hidden',
    ...sombra,
  },
  cartaoAberto: { borderColor: cores.primaria },
  cabeca: { flexDirection: 'row', alignItems: 'center', gap: 12, padding: 14 },
  cabecaTextos: { flex: 1, gap: 3 },
  nome: { fontSize: fonte.tituloCartao, fontWeight: peso.forte, lineHeight: entrelinha.texto, color: cores.texto },
  resumo: { fontSize: fonte.detalhe, fontWeight: peso.medio, color: cores.textoSuave },
  seta: { width: 24, fontSize: fonte.pergunta, fontWeight: peso.forte, textAlign: 'center', color: cores.texto },
  corpo: { paddingHorizontal: 14, paddingBottom: 14, gap: 8 },
  cuidados: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: raio.campo,
    borderWidth: 1,
    borderColor: cores.atencaoBorda,
    backgroundColor: cores.atencaoFundo,
  },
  cuidadosTexto: { flex: 1, fontSize: fonte.texto, lineHeight: entrelinha.texto, color: cores.atencaoCorpo },
  passo: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: raio.campo,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.cartao,
  },
  passoFeito: { borderColor: cores.sucessoBorda, backgroundColor: cores.sucessoFundoPasso },
  bola: { width: 30, height: 30, borderRadius: 15, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center' },
  bolaFeita: { backgroundColor: cores.sucesso },
  bolaTexto: { fontSize: fonte.texto, fontWeight: peso.forte, color: '#FFFFFF' },
  passoTexto: { flex: 1, fontSize: fonte.texto, lineHeight: entrelinha.texto, color: cores.texto },
});
