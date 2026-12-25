import type { ImageMetadata } from 'astro';

// As fotos são opcionais: se o arquivo não existir, a seção se ajusta sem ele.
const arquivos = import.meta.glob<{ default: ImageMetadata }>('../assets/fotos/*.{jpg,jpeg,png,webp}', { eager: true });

export const foto = (nome: string) =>
  Object.entries(arquivos).find(([caminho]) => caminho.split('/').pop()?.startsWith(`${nome}.`))?.[1].default;
