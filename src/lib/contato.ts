import dados from '../data/contato.json';

const env = import.meta.env;

export const contato = {
  ...dados,
  whatsapp: (env.PUBLIC_WHATSAPP || dados.whatsapp).replace(/\D/g, ''),
  email: env.PUBLIC_EMAIL || dados.email,
  formEndpoint: env.PUBLIC_FORM_ENDPOINT || dados.formEndpoint,
};

export const linkWhatsApp = (mensagem: string) =>
  contato.whatsapp ? `https://wa.me/${contato.whatsapp}?text=${encodeURIComponent(mensagem)}` : '';

/** 5562900000000 vira (62) 90000-0000 */
export const telefoneFormatado = contato.whatsapp.replace(/^55(\d{2})(\d{4,5})(\d{4})$/, '($1) $2-$3');
