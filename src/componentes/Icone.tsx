// Ícones de traço fino (desenhos próprios, 24 × 24), para navegação e linhas de informação.
// Os desenhos 3D dos cômodos e itens continuam no componente Ilustracao.
import Svg, { Circle, Path, Rect } from 'react-native-svg';

import { cores } from '@/tema';

export type NomeIcone =
  | 'inicio'
  | 'orcamentos'
  | 'conta'
  | 'fechar'
  | 'voltar'
  | 'seta'
  | 'endereco'
  | 'alerta'
  | 'telefone'
  | 'sair'
  | 'pessoa'
  | 'admin'
  | 'olho';

const pessoa = (
  <>
    <Circle cx={12} cy={8} r={4} />
    <Path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" />
  </>
);

const DESENHOS: Record<NomeIcone, React.ReactNode> = {
  inicio: <Path d="M3 10.5 12 3l9 7.5M5 9v11h14V9M10 20v-5h4v5" />,
  orcamentos: (
    <>
      <Rect x={5} y={4} width={14} height={17} rx={2} />
      <Path d="M9 2.5h6v3H9zM9 11h6M9 15h4" />
    </>
  ),
  conta: pessoa,
  pessoa,
  fechar: <Path d="M6 6l12 12M18 6 6 18" />,
  voltar: <Path d="M15 5l-7 7 7 7" />,
  seta: <Path d="M9 5l7 7-7 7" />,
  endereco: (
    <>
      <Path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21z" />
      <Circle cx={12} cy={9.5} r={2.5} />
    </>
  ),
  alerta: <Path d="M12 3.5 2.5 20h19L12 3.5zM12 10v4.5M12 17.2v.1" />,
  telefone: <Path d="M5 4h3.5L10 8.5 8 10a11 11 0 0 0 6 6l1.5-2 4.5 1.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  sair: <Path d="M9 4H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h3M15 16l4-4-4-4M19 12H9" />,
  admin: (
    <>
      <Circle cx={12} cy={12} r={3.5} />
      <Path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" />
    </>
  ),
  olho: (
    <>
      <Path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" />
      <Circle cx={12} cy={12} r={3} />
    </>
  ),
};

export function Icone({ nome, tamanho = 24, cor = cores.textoSuave }: { nome: NomeIcone; tamanho?: number; cor?: string }) {
  return (
    <Svg
      width={tamanho}
      height={tamanho}
      viewBox="0 0 24 24"
      fill="none"
      stroke={cor}
      strokeWidth={1.75}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden>
      {DESENHOS[nome]}
    </Svg>
  );
}
