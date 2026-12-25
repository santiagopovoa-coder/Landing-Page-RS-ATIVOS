import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { artigosPublicados } from '../lib/insights';
import home from '../data/home.json';

export async function GET({ site }: APIContext) {
  const artigos = await artigosPublicados();
  return rss({
    title: 'RS Insights',
    description: home.insights.texto,
    site: site!,
    customData: '<language>pt-BR</language>',
    items: artigos.map((a) => ({ title: a.data.titulo, description: a.data.resumo, pubDate: a.data.data, link: `/insights/${a.id}/` })),
  });
}
