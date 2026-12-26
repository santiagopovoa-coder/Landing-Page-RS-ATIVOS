import './formulario';
import './medicao';

const $ = <T extends Element>(s: string) => document.querySelector<T>(s);
const $$ = <T extends Element>(s: string) => [...document.querySelectorAll<T>(s)];

// Menu do celular
const topo = $<HTMLElement>('.topo')!;
const botao = $<HTMLButtonElement>('.menu-botao')!;
const abrirMenu = (aberto: boolean) => {
  topo.classList.toggle('aberto', aberto);
  botao.setAttribute('aria-expanded', String(aberto));
  botao.textContent = aberto ? 'Fechar' : 'Menu';
  document.body.style.overflow = aberto ? 'hidden' : '';
  for (const el of $$<HTMLElement>('main, footer, .zap')) el.inert = aberto;
};
botao.addEventListener('click', () => abrirMenu(!topo.classList.contains('aberto')));
addEventListener('keydown', (e) => {
  if (e.key !== 'Escape' || !topo.classList.contains('aberto')) return;
  abrirMenu(false);
  botao.focus();
});
matchMedia('(min-width: 901px)').addEventListener('change', (e) => e.matches && abrirMenu(false));

const rolar = () => topo.classList.toggle('rolou', scrollY > 24);
addEventListener('scroll', rolar, { passive: true });
rolar();

// Abertura: o cenário mais próximo do cursor passa a ser o escolhido
const svg = $<SVGSVGElement>('#cenarios');
const hero = $<HTMLElement>('.hero');
if (svg && hero) {
  const escolha = svg.querySelector<SVGPathElement>('.escolha')!;
  const linhas = [...svg.querySelectorAll<SVGPathElement>('path:not(.escolha)')];
  let atual = 5;
  hero.addEventListener('pointermove', (e) => {
    const { top, height } = svg.getBoundingClientRect();
    const y = ((e.clientY - top) / height) * 1228;
    const n = Math.max(0, Math.min(linhas.length - 1, Math.round(((y - 40) / 1120) * (linhas.length - 1))));
    if (n === atual) return;
    atual = n;
    escolha.setAttribute('d', linhas[n].getAttribute('d')!);
  });
}

// As linhas se desenham quando entram na tela
const vigia = new IntersectionObserver((entradas) => {
  for (const e of entradas) if (e.isIntersecting) {
    e.target.classList.add('visto');
    vigia.unobserve(e.target);
  }
}, { rootMargin: '0px 0px -15%' });
$$('.traco, .metodo svg').forEach((el) => vigia.observe(el));

// Filtro dos artigos
const filtros = $$<HTMLButtonElement>('#filtro button');
filtros.forEach((b) => b.addEventListener('click', () => {
  filtros.forEach((f) => f.setAttribute('aria-pressed', String(f === b)));
  $$<HTMLElement>('.artigos li').forEach((li) => (li.hidden = !!b.dataset.filtro && li.dataset.categoria !== b.dataset.filtro));
}));
