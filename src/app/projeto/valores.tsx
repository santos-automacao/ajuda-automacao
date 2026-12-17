// Passo 6 — dados do eletricista e do cliente, quem compra os equipamentos e valores.
// Referência: docs/prototipo/6-valores.html
import { Redirect } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';

import { Cartao, CampoTexto, CampoValor, TituloSecao } from '@/componentes/Blocos';
import { Ilustracao } from '@/componentes/Ilustracao';
import { Carregando, Tela } from '@/componentes/Tela';
import { Texto } from '@/componentes/Texto';
import { marcaModelo } from '@/dados/catalogo';
import type { NomeIlustracao } from '@/dados/ilustracoes';
import { useApp, useMarcarTela } from '@/estado/projeto';
import { formatarReais } from '@/logica/dinheiro';
import { irPara, voltarOu } from '@/logica/navegar';
import { calcularTotais } from '@/logica/proposta';
import { desenhoDoServico, recomendar } from '@/logica/recomendar';
import { cores, entrelinha, fonte, peso, sombraBarra } from '@/tema';

export default function TelaValores() {
  const { estado, dispatch } = useApp();
  useMarcarTela('/projeto/valores');
  const { projeto, perfil } = estado;

  if (!estado.carregado) return <Carregando />;
  if (!projeto) return <Redirect href="/" />;

  const rec = recomendar(projeto);
  const totais = calcularTotais(projeto, perfil, rec);
  const eletricistaCompra = projeto.quemCompra === 'eletricista';
  const linhas = rec.grupos.flatMap((g) => g.linhas);
  const semProduto = linhas.filter((l) => !l.produto).length;
  const desenhoDoProduto = (id: string) => linhas.find((l) => l.produto?.id === id)?.ilustracao ?? 'item_luz';
  const avisos = [
    totais.servicosSemValor > 0 ? `${totais.servicosSemValor} serviço(s) ainda sem valor.` : '',
    eletricistaCompra && totais.equipamentosSemPreco > 0 ? `${totais.equipamentosSemPreco} equipamento(s) ainda sem preço.` : '',
  ].filter(Boolean);

  return (
    <Tela
      passo={6}
      titulo="Valores e dados"
      subtitulo="Seus dados e valores ficam salvos para os próximos projetos."
      voltar={() => voltarOu('/projeto/lista')}
      continuar={() => irPara('/projeto/proposta')}
      textoContinuar="Ver proposta">
      <Cartao>
        <TituloSecao>Você</TituloSecao>
        <CampoTexto
          rotulo="Seu nome"
          valor={perfil.nome}
          placeholder="Ex.: João Eletricista"
          onMudar={(valor) => dispatch({ tipo: 'perfil', campo: 'nome', valor })}
        />
        <CampoTexto
          rotulo="Seu telefone"
          tipo="telefone"
          valor={perfil.telefone}
          placeholder="(11) 99999-9999"
          onMudar={(valor) => dispatch({ tipo: 'perfil', campo: 'telefone', valor })}
        />
      </Cartao>

      <Cartao>
        <TituloSecao>Cliente</TituloSecao>
        <CampoTexto
          rotulo="Nome do cliente"
          valor={projeto.cliente.nome}
          placeholder="Ex.: Maria Silva"
          onMudar={(valor) => dispatch({ tipo: 'cliente', campo: 'nome', valor })}
        />
        <CampoTexto
          rotulo="WhatsApp do cliente"
          tipo="telefone"
          valor={projeto.cliente.telefone}
          placeholder="(11) 99999-9999"
          onMudar={(valor) => dispatch({ tipo: 'cliente', campo: 'telefone', valor })}
        />
      </Cartao>

      <Cartao estilo={s.cartaoQuem}>
        <TituloSecao>Quem compra os equipamentos?</TituloSecao>
        <View style={s.trilho} accessibilityRole="radiogroup">
          <Escolha texto="O cliente compra" marcado={!eletricistaCompra} onPress={() => dispatch({ tipo: 'quemCompra', valor: 'cliente' })} />
          <Escolha texto="Eu compro e cobro" marcado={eletricistaCompra} onPress={() => dispatch({ tipo: 'quemCompra', valor: 'eletricista' })} />
        </View>
        <Texto style={s.explica}>
          {eletricistaCompra ? 'Você informa o preço de cada equipamento.' : 'A proposta lista os equipamentos, sem preço.'}
        </Texto>
      </Cartao>

      {eletricistaCompra ? (
        <Cartao estilo={s.cartaoLista}>
          <TituloSecao>Preço dos equipamentos</TituloSecao>
          {totais.equipamentos.map((e) => (
            <LinhaValor
              key={e.produto.id}
              desenho={desenhoDoProduto(e.produto.id)}
              titulo={`${e.produto.nome} (${marcaModelo(e.produto)})`}
              quantidade={e.quantidade}
              valor={e.precoUnitario}
              subtotal={e.subtotal}
              rotulo={`Preço de ${e.produto.nome}`}
              onMudar={(valor) => dispatch({ tipo: 'preco', produtoId: e.produto.id, valor })}
            />
          ))}
          {semProduto > 0 ? (
            <Texto style={s.alerta}>{semProduto} item(ns) ainda sem produto definido não entram no total.</Texto>
          ) : null}
        </Cartao>
      ) : null}

      <Cartao estilo={s.cartaoLista}>
        <TituloSecao>Mão de obra e serviços</TituloSecao>
        {totais.servicos.map((servico) => (
          <LinhaValor
            key={servico.servico}
            desenho={desenhoDoServico(servico.servico)}
            titulo={servico.servico}
            quantidade={servico.quantidade}
            valor={servico.valorUnitario}
            subtotal={servico.subtotal}
            rotulo={`Valor de ${servico.servico}`}
            onMudar={(valor) => dispatch({ tipo: 'valorServico', servico: servico.servico, valor })}
          />
        ))}
      </Cartao>

      <View style={s.total}>
        {eletricistaCompra ? (
          <Texto style={s.totalParte}>
            Equipamentos {formatarReais(totais.totalEquipamentos)} + serviços {formatarReais(totais.totalServicos)}
          </Texto>
        ) : null}
        <Texto style={s.totalRotulo}>{eletricistaCompra ? 'Valor total' : 'Valor total dos serviços'}</Texto>
        <Texto style={s.totalValor}>{formatarReais(totais.total)}</Texto>
        {avisos.map((aviso) => (
          <Texto key={aviso} style={s.totalAviso}>
            {aviso}
          </Texto>
        ))}
      </View>
    </Tela>
  );
}

/** Um lado do seletor "Quem compra". */
function Escolha({ texto, marcado, onPress }: { texto: string; marcado: boolean; onPress: () => void }) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: marcado }}
      onPress={onPress}
      style={[s.escolha, marcado && s.escolhaMarcada]}>
      <Texto style={[s.escolhaTexto, marcado && s.escolhaTextoMarcada]}>{texto}</Texto>
    </Pressable>
  );
}

function LinhaValor(props: {
  desenho: NomeIlustracao;
  titulo: string;
  quantidade: number;
  valor: number | null;
  subtotal: number;
  rotulo: string;
  onMudar: (valor: number | null) => void;
}) {
  return (
    <View style={s.linha}>
      <View style={s.linhaTopo}>
        <Ilustracao nome={props.desenho} tamanho={32} />
        <Texto style={s.linhaTitulo}>{props.titulo}</Texto>
      </View>
      <View style={s.linhaValores}>
        <Texto style={s.quantidade}>{props.quantidade} ×</Texto>
        <CampoValor valor={props.valor} onMudar={props.onMudar} rotulo={props.rotulo} />
        <Texto style={s.subtotal}>{formatarReais(props.subtotal)}</Texto>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  cartaoQuem: { gap: 10 },
  trilho: { flexDirection: 'row', gap: 6, padding: 5, borderRadius: 22, backgroundColor: cores.trilho },
  escolha: { flex: 1, minHeight: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 6 },
  escolhaMarcada: { backgroundColor: cores.primaria },
  escolhaTexto: { fontSize: fonte.texto, fontWeight: peso.forte, color: cores.texto, textAlign: 'center' },
  escolhaTextoMarcada: { color: '#FFFFFF' },
  explica: { fontSize: fonte.texto, color: cores.textoSuave, paddingHorizontal: 4 },
  cartaoLista: { gap: 4 },
  alerta: { fontSize: fonte.texto, color: cores.atencaoTexto, fontWeight: peso.forte, paddingTop: 8 },
  linha: { gap: 8, borderTopWidth: 1, borderTopColor: cores.divisoria, paddingTop: 12, paddingBottom: 4 },
  linhaTopo: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  linhaTitulo: { flex: 1, fontSize: fonte.texto, fontWeight: peso.forte, lineHeight: entrelinha.texto, color: cores.texto },
  linhaValores: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  quantidade: { fontSize: fonte.texto, color: cores.textoSuave, minWidth: 30 },
  subtotal: { fontSize: fonte.texto, fontWeight: peso.forte, color: cores.texto, minWidth: 92, textAlign: 'right' },
  total: {
    padding: 20,
    borderRadius: 26,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    gap: 4,
    boxShadow: sombraBarra.boxShadow,
  },
  totalParte: { fontSize: fonte.detalhe, fontWeight: peso.medio, color: cores.textoSobreEscuro, textAlign: 'center' },
  totalRotulo: { fontSize: fonte.texto, fontWeight: peso.forte, color: cores.textoSobreEscuro },
  totalValor: { fontSize: fonte.total, fontWeight: peso.forte, color: '#FFFFFF' },
  totalAviso: { fontSize: fonte.detalhe, fontWeight: peso.medio, color: cores.destaque, textAlign: 'center' },
});
