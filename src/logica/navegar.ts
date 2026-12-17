import { router, type Href } from 'expo-router';

/** Volta uma tela; se não houver histórico (link aberto direto), vai para o destino. */
export function voltarOu(destino: string) {
  if (router.canGoBack()) router.back();
  else router.replace(destino as Href);
}

/**
 * ✕ do orçamento: fecha os passos e mostra o Início. O projeto já está salvo no aparelho.
 * dismissTo desempilha até o Início (no site, o "voltar" do navegador não reabre um passo).
 */
export function sairDoProjeto() {
  router.dismissTo('/');
}

export function irPara(destino: string) {
  router.push(destino as Href);
}
