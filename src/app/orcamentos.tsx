// "Meus orçamentos": lista com número, cliente, data e valor. Tocou, abre o PDF
// (a cópia exata da proposta que foi gerada). Decisão do dono, 29/11/2026.
import { useEffect, useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Aviso, Selo } from '@/componentes/Blocos';
import { Botao } from '@/componentes/Botoes';
import { Carregando, Tela } from '@/componentes/Tela';
import { useSessao } from '@/estado/sessao';
import { formatarReais } from '@/logica/dinheiro';
import { voltarOu } from '@/logica/navegar';
import { listarOrcamentos, pdfDoOrcamento, type ResumoOrcamento } from '@/logica/nuvem';
import { abrirPdf } from '@/logica/pdf';
import { cores, fonte, TOQUE_MINIMO } from '@/tema';

function dataCurta(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
}

export default function MeusOrcamentos() {
  const { sessao } = useSessao();
  const usuario = sessao?.user.id ?? '';
  const [lista, setLista] = useState<ResumoOrcamento[] | null>(null);
  const [semInternet, setSemInternet] = useState(false);
  const [abrindo, setAbrindo] = useState<string | null>(null);
  const [mensagem, setMensagem] = useState<string | null>(null);
  const [recarregar, setRecarregar] = useState(0);

  useEffect(() => {
    let ativo = true;
    listarOrcamentos(usuario)
      .then((r) => {
        if (!ativo) return;
        setLista(r.lista);
        setSemInternet(r.semInternet);
      })
      .catch(() => ativo && (setLista([]), setSemInternet(true)));
    return () => {
      ativo = false;
    };
  }, [usuario, recarregar]);

  async function abrir(orcamento: ResumoOrcamento) {
    if (abrindo) return;
    setAbrindo(orcamento.id);
    setMensagem(null);
    try {
      const r = await abrirPdf(() => pdfDoOrcamento(usuario, orcamento.id));
      if (r === 'bloqueado') setMensagem('O navegador bloqueou a janela do PDF. Permita pop-ups para este site e toque de novo.');
      else if (r === 'sem-dados') setMensagem('Não foi possível abrir este PDF. Para abrir, o aparelho precisa de internet.');
      else if (Platform.OS === 'web') setMensagem('Na janela que abriu, escolha “Salvar como PDF” ou “Imprimir”.');
    } finally {
      setAbrindo(null);
    }
  }

  if (lista === null) return <Carregando />;

  return (
    <Tela
      titulo="Meus orçamentos"
      subtitulo="Toque num orçamento para abrir o PDF."
      voltar={() => voltarOu('/')}>
      {semInternet ? (
        <Aviso nivel="info" itens={['Sem internet: mostrando a última lista guardada neste aparelho.']}>
          <Botao variante="secundario" texto="Tentar de novo" onPress={() => setRecarregar((n) => n + 1)} />
        </Aviso>
      ) : null}
      {mensagem ? <Aviso nivel="info" itens={[mensagem]} /> : null}

      {lista.length === 0 ? (
        <Aviso
          nivel="info"
          titulo="Nenhum orçamento ainda"
          itens={['O orçamento aparece aqui quando você chega na tela “Proposta pronta”.']}
        />
      ) : null}

      <View style={s.lista} accessibilityRole="list">
        {lista.map((o) => (
          <Pressable
            key={o.id}
            accessibilityRole="button"
            accessibilityLabel={`Orçamento ${o.numero ? `número ${o.numero}` : 'sem número'}, ${o.clienteNome || 'sem nome do cliente'}, ${dataCurta(o.data)}, ${formatarReais(o.total)}. Abrir PDF.`}
            onPress={() => abrir(o)}
            disabled={!!abrindo}
            style={({ pressed }) => [s.linha, pressed && s.linhaPressionada]}>
            <Text style={s.icone}>📄</Text>
            <View style={s.meio}>
              <Text style={s.numero}>{o.numero ? `Nº ${o.numero}` : 'Nº a definir'}</Text>
              <Text style={s.cliente} numberOfLines={2}>
                {o.clienteNome || 'Cliente sem nome'}
              </Text>
              <Text style={s.data}>{dataCurta(o.data)}</Text>
              {o.pendente ? <Selo texto="Aguardando internet para guardar na conta" /> : null}
            </View>
            <View style={s.direita}>
              <Text style={s.valor}>{formatarReais(o.total)}</Text>
              <Text style={s.abrir}>{abrindo === o.id ? 'Abrindo...' : 'Abrir PDF ›'}</Text>
            </View>
          </Pressable>
        ))}
      </View>
    </Tela>
  );
}

const s = StyleSheet.create({
  lista: { gap: 12 },
  linha: {
    minHeight: TOQUE_MINIMO + 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: cores.cartao,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: cores.borda,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  linhaPressionada: { backgroundColor: cores.primariaClara, borderColor: cores.primaria },
  icone: { fontSize: 30 },
  meio: { flex: 1, gap: 2 },
  numero: { fontSize: fonte.pequeno, fontWeight: '800', color: cores.primaria },
  cliente: { fontSize: fonte.texto + 1, fontWeight: '700', color: cores.texto },
  data: { fontSize: fonte.pequeno, color: cores.textoSuave },
  direita: { alignItems: 'flex-end', gap: 4 },
  valor: { fontSize: fonte.texto + 1, fontWeight: '800', color: cores.texto },
  abrir: { fontSize: fonte.pequeno, fontWeight: '700', color: cores.primaria },
});
