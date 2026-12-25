/** Linha da metodologia: começa emaranhada e termina em uma direção clara. */
export function tracadoDoMetodo(largura = 1200, altura = 260) {
  const passos = 900;
  const pontos: string[] = [];
  for (let i = 0; i <= passos; i++) {
    const t = i / passos;
    const caos = Math.max(0, 1 - t / 0.72) ** 1.15;
    const a = t * 118;
    const x = 110 + t * (largura - 122) + caos * (Math.sin(a) * 88 + Math.sin(a * 0.37) * 34);
    const y = altura * 0.56 - Math.max(0, t - 0.6) * 230 + caos * (Math.cos(a * 0.81) * 84 + Math.sin(a * 1.7) * 26);
    pontos.push(`${x.toFixed(1)} ${y.toFixed(1)}`);
  }
  return `M${pontos.join('L')}`;
}
