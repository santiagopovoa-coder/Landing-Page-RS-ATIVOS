import { getCollection, type CollectionEntry } from 'astro:content';

export async function artigosPublicados() {
  const artigos = await getCollection('insights', ({ data }) => !data.rascunho);
  return artigos.sort((a, b) => b.data.data.valueOf() - a.data.data.valueOf() || a.id.localeCompare(b.id));
}

export const minutosDeLeitura = (artigo: CollectionEntry<'insights'>) =>
  Math.max(1, Math.round((artigo.body ?? '').split(/\s+/).length / 200));

export const dataPorExtenso = (data: Date) =>
  data.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
