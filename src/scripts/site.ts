import './retrato';
import './formulario';

const $ = <T extends Element>(s: string, raiz: ParentNode = document) => raiz.querySelector<T>(s);
const $$ = <T extends Element>(s: string, raiz: ParentNode = document) => [...raiz.querySelectorAll<T>(s)];
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;

// Menu
const topo = $<HTMLElement>('.topo')!;
const botao = $<HTMLButtonElement>('.menu-botao')!;
const abrirMenu = (aberto: boolean) => {
  topo.classList.toggle('aberto', aberto);
  botao.setAttribute('aria-expanded', String(aberto));
  $('.menu-rotulo', botao)!.textContent = aberto ? 'Fechar' : 'Menu';
  document.body.style.overflow = aberto ? 'hidden' : '';
  for (const el of $$<HTMLElement>('main, footer')) el.inert = aberto;
};
botao.addEventListener('click', () => abrirMenu(!topo.classList.contains('aberto')));
$('#menu')!.addEventListener('click', (e) => (e.target as Element).closest('a') && abrirMenu(false));
addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && topo.classList.contains('aberto')) {
    abrirMenu(false);
    botao.focus();
  }
});
matchMedia('(min-width: 861px)').addEventListener('change', (e) => e.matches && abrirMenu(false));

// Item do menu correspondente à seção em que a pessoa está
const vigia = new IntersectionObserver(
  (entradas) => {
    for (const { isIntersecting, target } of entradas) {
      const link = $(`.menu a[href$="#${target.id}"]`) ?? (target.id === 'insights' ? $('.menu a[href$="insights/"]') : null);
      link?.classList.toggle('atual', isIntersecting);
    }
  },
  { root: document, rootMargin: '-45% 0px -54%' },
);
$$('main section[id]').forEach((s) => vigia.observe(s));

// Entrada suave dos blocos
const entrada = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('visto');
      entrada.unobserve(e.target);
    }
  },
  { root: document, rootMargin: '0px 0px -8%' },
);
$$('[data-r]').forEach((el) => entrada.observe(el));

// O botão flutuante sai de cena quando a abertura ou o formulário estão na tela
const zap = $('.zap');
const semZap = new Set<Element>();
const vigiaZap = new IntersectionObserver(
  (entradas) => {
    for (const e of entradas) semZap[e.isIntersecting ? 'add' : 'delete'](e.target);
    zap?.classList.toggle('oculto', semZap.size > 0);
  },
  { root: document, rootMargin: '0px 0px -25%' },
);
if (zap) $$('.hero, #contato').forEach((s) => vigiaZap.observe(s));

// Manifesto: as palavras se acendem conforme a leitura
const frases = semMovimento ? [] : $$<HTMLElement>('[data-frase]');
const palavras = frases.map((p) => {
  const spans = p.textContent!.split(' ').map((t) => Object.assign(document.createElement('span'), { textContent: t }));
  p.replaceChildren(...spans.flatMap((s, i) => (i ? [' ', s] : [s])));
  return spans;
});
const tracado = $<SVGElement>('#tracado');

let marcado = false;
const aoRolar = () => {
  marcado = false;
  topo.classList.toggle('rolou', scrollY > 40);
  frases.forEach((p, i) => {
    const { top, height } = p.getBoundingClientRect();
    if (top > innerHeight * 1.5 || top + height < -innerHeight) return;
    const lido = (innerHeight * 0.88 - top) / (innerHeight * 0.3 + height * 0.6);
    palavras[i].forEach((s, n) => s.classList.toggle('apagada', n / palavras[i].length >= lido));
  });
  if (tracado && !semMovimento) {
    const { top } = tracado.getBoundingClientRect();
    const feito = Math.min(1, Math.max(0, (innerHeight * 0.92 - top) / (innerHeight * 0.62)));
    tracado.style.setProperty('--resta', String(1 - feito));
  }
};
const pedir = () => {
  if (!marcado) requestAnimationFrame(aoRolar);
  marcado = true;
};
addEventListener('scroll', pedir, { passive: true });
addEventListener('resize', pedir);
aoRolar();

// Decisões: abas com teclado
const abas = $$<HTMLButtonElement>('#decisoes [role=tab]');
const paineis = $$<HTMLElement>('#decisoes [role=tabpanel]');
const escolher = (n: number, foco = false) => {
  abas.forEach((a, i) => {
    a.setAttribute('aria-selected', String(i === n));
    a.tabIndex = i === n ? 0 : -1;
    paineis[i].toggleAttribute('data-ativo', i === n);
    paineis[i].toggleAttribute('data-troca', i === n);
  });
  if (foco) abas[n].focus();
};
abas.forEach((a, i) => {
  a.addEventListener('click', () => escolher(i));
  a.addEventListener('keydown', (e) => {
    const alvo = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: abas.length - 1 }[e.key];
    if (alvo === undefined) return;
    e.preventDefault();
    escolher((alvo + abas.length) % abas.length, true);
  });
});

// Filtro dos artigos
const filtros = $$<HTMLButtonElement>('#filtro button');
filtros.forEach((b) =>
  b.addEventListener('click', () => {
    filtros.forEach((f) => f.setAttribute('aria-pressed', String(f === b)));
    $$<HTMLElement>('.artigos li').forEach((li) => (li.hidden = !!b.dataset.filtro && li.dataset.categoria !== b.dataset.filtro));
  }),
);
