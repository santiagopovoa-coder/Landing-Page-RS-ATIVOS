// Google Analytics 4: só carrega com o código preenchido em contato.json e com o aceite do visitante.
declare global { interface Window { dataLayer?: unknown[] } }

const faixa = document.querySelector<HTMLElement>('#cookies');
const id = faixa?.dataset.ga4;
const CHAVE = 'rs-cookies';
const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
let ligado = false;

function gtag(..._args: unknown[]) {
  // O GA4 exige o objeto arguments original
  window.dataLayer!.push(arguments);
}
const ligar = () => {
  if (!id || ligado) return;
  ligado = true;
  window.dataLayer = window.dataLayer || [];
  gtag('js', new Date());
  gtag('config', id);
  document.head.append(Object.assign(document.createElement('script'), { async: true, src: `https://www.googletagmanager.com/gtag/js?id=${id}` }));
};
export const registrar = (evento: string, dados: Record<string, string> = {}) => { if (ligado) gtag('event', evento, dados); };

if (faixa && id) {
  const escolha = ler();
  if (escolha === 'sim') ligar();
  else if (!escolha) faixa.hidden = false;
  faixa.addEventListener('click', (e) => {
    const resposta = (e.target as HTMLElement).dataset.aceita;
    if (!resposta) return;
    try { localStorage.setItem(CHAVE, resposta); } catch { /* sem armazenamento, pergunta de novo na próxima visita */ }
    faixa.hidden = true;
    if (resposta === 'sim') ligar();
    else if (ligado) location.reload();
  });
  document.querySelector('#rever-cookies')?.addEventListener('click', () => (faixa.hidden = false));
}
document.addEventListener('click', (e) => {
  const alvo = (e.target as Element).closest<HTMLElement>('[data-evento]');
  if (alvo) registrar(alvo.dataset.evento!, { pagina: location.pathname });
});
