import { registrar } from './medicao';

const form = document.querySelector<HTMLFormElement>('#form-contato');

if (form) {
  const aviso = form.querySelector<HTMLElement>('#form-aviso')!;
  const enviar = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const { endpoint, whatsapp, email } = form.dataset;

  // Próximos cinco dias úteis, sem os feriados nacionais de data fixa (dia/mês)
  const feriados = ['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '20/11', '25/12'];
  const dias = form.querySelector('#dias');
  const dia = new Date();
  while (dias && dias.childElementCount < 5) {
    dia.setDate(dia.getDate() + 1);
    if (dia.getDay() % 6 === 0 || feriados.includes(`${dia.getDate()}/${dia.getMonth() + 1}`)) continue;
    const texto = dia.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }).replace('-feira', '');
    const opcao = document.createElement('label');
    opcao.className = 'opcao';
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'dia', value: texto, id: `dia-${dias.childElementCount}` });
    opcao.append(input, Object.assign(document.createElement('span'), { textContent: texto }));
    dias.append(opcao);
  }
  form.querySelector<HTMLElement>('#agenda')?.removeAttribute('hidden');

  // A segunda pergunta acompanha a necessidade escolhida
  const mostrarDetalhe = () => {
    const slug = form.querySelector<HTMLInputElement>('[name=necessidade]:checked')?.dataset.slug;
    form.querySelectorAll<HTMLFieldSetElement>('[data-para]').forEach((f) => {
      f.hidden = f.disabled = f.dataset.para !== slug;
    });
  };
  // /contato/#estrategia-empresarial já chega com o assunto marcado
  const marcarPeloEndereco = () => {
    const opcao = [...form.querySelectorAll<HTMLInputElement>('[name=necessidade]')].find((o) => `#${o.dataset.slug}` === location.hash);
    if (opcao) opcao.checked = true;
    mostrarDetalhe();
  };
  marcarPeloEndereco();
  addEventListener('hashchange', marcarPeloEndereco);
  form.addEventListener('change', (e) => {
    if ((e.target as HTMLInputElement).name !== 'necessidade') return;
    mostrarDetalhe();
    conferirNecessidade();
  });
  const grupo = form.querySelector<HTMLFieldSetElement>('[data-obrigatorio]')!;
  const conferirNecessidade = () => {
    const ok = !!grupo.querySelector(':checked');
    grupo.querySelector('.erro')?.remove();
    if (!ok) grupo.append(Object.assign(document.createElement('span'), { className: 'erro', role: 'alert', textContent: 'Escolha um assunto. Se tiver dúvida, marque "Ainda não sei".' }));
    return ok;
  };


  const mensagemDe = (c: HTMLInputElement) => {
    if (c.name === 'telefone' && c.value && ![10, 11].includes(c.value.replace(/\D/g, '').replace(/^55(?=\d{10})/, '').length)) return 'Informe o número com DDD.';
    if (c.validity.valueMissing) return c.type === 'checkbox' ? 'Precisamos da sua autorização para responder.' : 'Preencha este campo.';
    if (c.validity.typeMismatch) return 'Confira o e-mail digitado.';
    return '';
  };
  const conferir = (c: HTMLInputElement) => {
    const texto = c.required && c.type !== 'checkbox' && !c.value.trim() ? 'Preencha este campo.' : mensagemDe(c);
    const id = `${c.id}-erro`;
    document.getElementById(id)?.remove();
    c.toggleAttribute('aria-invalid', false);
    c.removeAttribute('aria-describedby');
    if (!texto) return true;
    c.setAttribute('aria-invalid', 'true');
    c.setAttribute('aria-describedby', id);
    c.parentElement!.append(Object.assign(document.createElement('span'), { id, className: 'erro', textContent: texto }));
    return false;
  };
  const campos = [...form.querySelectorAll<HTMLInputElement>('.campo input, #f-aceite')];
  form.addEventListener('input', (e) => {
    const c = e.target as HTMLInputElement;
    if (c.hasAttribute('aria-invalid')) conferir(c);
  });

  const avisar = (texto: string, link?: { href: string; texto: string }) => {
    aviso.replaceChildren(texto);
    if (link) aviso.append(' ', Object.assign(document.createElement('a'), { href: link.href, textContent: link.texto, target: '_blank', rel: 'noopener' }));
    aviso.focus();
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const semAssunto = !conferirNecessidade();
    const comErro = campos.filter((c) => !conferir(c));
    if (semAssunto) return grupo.querySelector('input')!.focus();
    if (comErro.length) return comErro[0].focus();

    const dados = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
    if (dados.site) return;
    delete dados.site;

    const resumo = [
      'Olá! Gostaria de agendar uma conversa.',
      `Nome: ${dados.nome}`,
      `Empresa: ${dados.empresa}`,
      `Cargo: ${dados.cargo}`,
      `WhatsApp: ${dados.telefone}`,
      dados.email && `E-mail: ${dados.email}`,
      `Assunto: ${dados.necessidade}${dados.detalhe ? ` (${dados.detalhe})` : ''}`,
      dados.dia && `Dia sugerido: ${dados.dia}`,
      dados.periodo && `Período: ${dados.periodo}`,
      dados.mensagem && `Mensagem: ${dados.mensagem}`,
    ].filter(Boolean).join('\n');
    const zap = whatsapp && { href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(resumo)}`, texto: 'Enviar pelo WhatsApp' };
    const correio = email && { href: `mailto:${email}?subject=${encodeURIComponent(`Conversa: ${dados.empresa}`)}&body=${encodeURIComponent(resumo)}`, texto: 'Enviar por e-mail' };
    const alternativa = zap || correio || undefined;

    if (!endpoint) {
      if (alternativa) avisar('Sua mensagem está pronta. Falta só enviar:', alternativa);
      else avisar('O envio ainda não está ativo neste site. Nenhum dado foi enviado.');
      return;
    }

    enviar.disabled = true;
    enviar.textContent = 'Enviando...';
    try {
      const resposta = await fetch(endpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(dados) });
      if (!resposta.ok) throw new Error(String(resposta.status));
      form.reset();
      mostrarDetalhe();
      registrar('generate_lead', { assunto: dados.necessidade });
      avisar('Recebemos seu pedido. Vamos confirmar o horário pelo seu WhatsApp.');
    } catch {
      avisar(alternativa ? 'Não conseguimos enviar agora. Seus dados continuam no formulário.' : 'Não conseguimos enviar agora. Seus dados continuam no formulário, tente de novo em instantes.', alternativa);
    } finally {
      enviar.disabled = false;
      enviar.textContent = 'Pedir uma conversa';
    }
  });
}
