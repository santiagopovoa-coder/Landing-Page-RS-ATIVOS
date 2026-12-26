const form = document.querySelector<HTMLFormElement>('#form-contato');

if (form) {
  const aviso = form.querySelector<HTMLElement>('#form-aviso')!;
  const enviar = form.querySelector<HTMLButtonElement>('button[type=submit]')!;
  const { endpoint, whatsapp, email } = form.dataset;

  // Próximos cinco dias úteis, sem os feriados nacionais de data fixa (dia/mês)
  const feriados = ['1/1', '21/4', '1/5', '7/9', '12/10', '2/11', '15/11', '20/11', '25/12'];
  const dias = form.querySelector('#dias')!;
  const dia = new Date();
  while (dias.childElementCount < 5) {
    dia.setDate(dia.getDate() + 1);
    if (dia.getDay() % 6 === 0 || feriados.includes(`${dia.getDate()}/${dia.getMonth() + 1}`)) continue;
    const texto = dia.toLocaleDateString('pt-BR', { weekday: 'long', day: '2-digit', month: '2-digit' }).replace('-feira', '');
    const opcao = document.createElement('label');
    opcao.className = 'opcao';
    const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'dia', value: texto });
    opcao.append(input, Object.assign(document.createElement('span'), { textContent: texto }));
    dias.append(opcao);
  }
  form.querySelector<HTMLElement>('#agenda')!.hidden = false;

  const mensagemDe = (c: HTMLInputElement) => {
    if (c.name === 'telefone' && c.value && ![10, 11].includes(c.value.replace(/\D/g, '').replace(/^55(?=\d{10})/, '').length)) return 'Informe o número com DDD.';
    if (c.validity.valueMissing) return c.type === 'checkbox' ? 'Precisamos da sua autorização para responder.' : 'Preencha este campo.';
    if (c.validity.typeMismatch) return 'Confira o e-mail digitado.';
    return '';
  };
  const conferir = (c: HTMLInputElement) => {
    const texto = c.value.trim() || c.type === 'checkbox' ? mensagemDe(c) : 'Preencha este campo.';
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
  const obrigatorios = [...form.querySelectorAll<HTMLInputElement>('[required]')];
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
    const comErro = obrigatorios.filter((c) => !conferir(c));
    if (comErro.length) return comErro[0].focus();

    const dados = Object.fromEntries([...new FormData(form)].map(([k, v]) => [k, String(v).trim()]));
    if (dados.site) return;
    delete dados.site;

    const resumo = [
      'Olá! Gostaria de agendar uma conversa estratégica.',
      `Nome: ${dados.nome}`,
      `Empresa: ${dados.empresa}`,
      `WhatsApp: ${dados.telefone}`,
      `E-mail: ${dados.email}`,
      `Assunto: ${dados.desafio}`,
      dados.dia && `Dia sugerido: ${dados.dia}`,
      dados.periodo && `Período: ${dados.periodo}`,
      dados.mensagem && `Mensagem: ${dados.mensagem}`,
    ].filter(Boolean).join('\n');
    const zap = whatsapp && { href: `https://wa.me/${whatsapp}?text=${encodeURIComponent(resumo)}`, texto: 'Enviar pelo WhatsApp' };
    const correio = email && { href: `mailto:${email}?subject=${encodeURIComponent(`Conversa estratégica: ${dados.empresa}`)}&body=${encodeURIComponent(resumo)}`, texto: 'Enviar por e-mail' };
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
      avisar('Recebemos seu pedido. Vamos confirmar o horário pelo seu WhatsApp ou e-mail.');
    } catch {
      avisar(alternativa ? 'Não conseguimos enviar agora. Seus dados continuam no formulário.' : 'Não conseguimos enviar agora. Seus dados continuam no formulário, tente de novo em instantes.', alternativa);
    } finally {
      enviar.disabled = false;
      enviar.textContent = 'Solicitar conversa estratégica';
    }
  });
}
