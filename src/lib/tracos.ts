/** Desenhos de linha usados como ícones e ilustrações. Todos cabem em 480 x 360. */
export interface Traco { linhas: string[]; destaque: string; pontos?: [number, number][] }

const n = (v: number) => v.toFixed(1);
const serie = (total: number, f: (t: number, i: number) => string) => Array.from({ length: total }, (_, i) => f(i / (total - 1), i));

// Um ponto de partida, vários cenários, uma escolha
const leque = (t: number) => `M20 250C150 250 210 ${n(250 - (0.5 - t) * 60)} 460 ${n(20 + t * 320)}`;
// Muitas oportunidades passam pelas etapas e viram um fluxo constante
const funil = (t: number) => `M20 ${n(20 + t * 320)}C170 ${n(20 + t * 320)} 190 ${n(180 + (t - 0.5) * 34)} 300 ${n(180 + (t - 0.5) * 34)}L460 ${n(180 + (t - 0.5) * 34)}`;
// Uma operação que se desdobra em outras
const ramo = (x0: number, y0: number, x1: number, y1: number) => `M${x0} ${y0}C${(x0 + x1) / 2} ${y0} ${(x0 + x1) / 2} ${y1} ${x1} ${y1}`;
// Camadas que se somam e crescem
const camada = (t: number) => `M20 ${n(340 - t * 24)}C200 ${n(338 - t * 34)} 330 ${n(320 - t * 130)} 460 ${n(312 - t * 290)}`;

export const tracos: Record<string, Traco> = {
  'estrategia-empresarial': { linhas: serie(11, leque), destaque: leque(0.2), pontos: [[20, 250], [460, 84]] },
  'estruturacao-comercial': { linhas: [...serie(11, funil), 'M150 40V320', 'M225 105V255', 'M300 145V215'], destaque: funil(0.5), pontos: [[460, 180]] },
  'expansao-de-negocios': {
    linhas: [
      ramo(20, 180, 170, 80), ramo(20, 180, 170, 280),
      ...[20, 70, 140].map((y) => ramo(170, 80, 320, y)), ...[220, 290, 340].map((y) => ramo(170, 280, 320, y)),
      ...[10, 34].map((y) => ramo(320, 20, 460, y)), ...[92, 122, 160].map((y) => ramo(320, y < 150 ? 70 : 140, 460, y)),
      ...[204, 236].map((y) => ramo(320, 220, 460, y)), ...[280, 306].map((y) => ramo(320, 290, 460, y)), ...[330, 352].map((y) => ramo(320, 340, 460, y)),
    ],
    destaque: `${ramo(20, 180, 170, 80)}${ramo(170, 80, 320, 70)}${ramo(320, 70, 460, 62)}`,
    pontos: [[20, 180], [170, 80], [320, 70], [460, 62]],
  },
  'geracao-de-valor': { linhas: serie(10, camada).slice(0, -1), destaque: camada(1), pontos: [[460, 22]] },
};
