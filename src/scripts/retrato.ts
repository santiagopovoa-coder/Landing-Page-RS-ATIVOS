/**
 * Retrato da abertura: a máquina vê pontos; a atenção humana revela a pessoa.
 * Os pontos são desenhados uma única vez. O que se move é só a máscara do canvas.
 */
const caixa = document.querySelector<HTMLElement>('#retrato');
const canvas = caixa?.querySelector('canvas');
const ctx = canvas?.getContext('2d');

if (caixa && canvas && ctx) {
  const foto = caixa.querySelector('img')!;
  const amostra = new Image();

  const desenhar = () => {
    const { width: w, height: h } = caixa.getBoundingClientRect();
    if (!w || !h) return;
    const escala = Math.min(devicePixelRatio, 2);
    canvas.width = w * escala;
    canvas.height = h * escala;
    ctx.scale(escala, escala);
    ctx.fillStyle = '#080A0C';
    ctx.fillRect(0, 0, w, h);

    // Mesmo enquadramento que o CSS dá à foto (object-fit: cover)
    const [px, py] = getComputedStyle(foto).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    const k = Math.max(w / amostra.width, h / amostra.height);
    const dx = (w - amostra.width * k) * px;
    const dy = (h - amostra.height * k) * py;
    const passo = w < 600 ? 6 : 8;
    const cols = Math.ceil(w / passo);
    const lins = Math.ceil(h / passo);
    const grade = document.createElement('canvas');
    grade.width = cols;
    grade.height = lins;
    const g = grade.getContext('2d', { willReadFrequently: true })!;
    g.drawImage(amostra, dx / passo, dy / passo, (amostra.width * k) / passo, (amostra.height * k) / passo);
    const { data } = g.getImageData(0, 0, cols, lins);

    ctx.fillStyle = '#A4AAB3';
    ctx.beginPath();
    for (let i = 0; i < cols * lins; i++) {
      const luz = data[i * 4] / 255;
      const raio = Math.pow(luz, 0.8) * passo * 0.52;
      if (raio < 0.35) continue;
      const x = ((i % cols) + 0.5) * passo;
      const y = (Math.floor(i / cols) + 0.5) * passo;
      ctx.moveTo(x + raio, y);
      ctx.arc(x, y, raio, 0, 7);
    }
    ctx.fill();
  };

  amostra.onload = () => {
    let espera = 0;
    new ResizeObserver(() => {
      clearTimeout(espera);
      espera = window.setTimeout(desenhar, canvas.width === 300 ? 0 : 120);
    }).observe(caixa);
  };
  amostra.src = caixa.dataset.amostra!;

  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    const estilo = getComputedStyle(caixa);
    const inicio = [parseFloat(estilo.getPropertyValue('--x')), parseFloat(estilo.getPropertyValue('--y'))];
    let atual = [...inicio];
    let alvo = [...inicio];
    let rodando = false;
    const quadro = () => {
      atual = atual.map((v, i) => v + (alvo[i] - v) * 0.09);
      caixa.style.setProperty('--x', `${atual[0].toFixed(2)}%`);
      caixa.style.setProperty('--y', `${atual[1].toFixed(2)}%`);
      rodando = atual.some((v, i) => Math.abs(alvo[i] - v) > 0.05);
      if (rodando) requestAnimationFrame(quadro);
    };
    const ir = (destino: number[]) => {
      alvo = destino;
      if (!rodando) {
        rodando = true;
        requestAnimationFrame(quadro);
      }
    };
    const secao = caixa.closest('section')!;
    secao.addEventListener('pointermove', (e) => {
      const r = caixa.getBoundingClientRect();
      const x = ((e.clientX - r.left) / r.width) * 100;
      ir(x < 0 ? inicio : [x, ((e.clientY - r.top) / r.height) * 100]);
    });
    secao.addEventListener('pointerleave', () => ir(inicio));
  }
}
