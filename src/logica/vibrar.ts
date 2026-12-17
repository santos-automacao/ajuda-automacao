// Vibração curta do celular ao tocar (no site, vibrar.web.ts não faz nada).
import * as Haptics from 'expo-haptics';

export type Vibracao = 'toque' | 'avanco' | 'sucesso';

/** toque = − e + · avanco = Continuar · sucesso = PDF pronto. Nunca lança erro. */
export function vibrar(tipo: Vibracao): void {
  try {
    const pedido =
      tipo === 'toque'
        ? Haptics.selectionAsync()
        : tipo === 'avanco'
          ? Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)
          : Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    pedido.catch(() => {});
  } catch {
    // Aparelho sem motor de vibração: segue sem vibrar.
  }
}
