// Copia o painel de edição (Sveltia CMS) para /admin, sem depender de CDN externa.
import { copyFile } from 'node:fs/promises';

await copyFile('node_modules/@sveltia/cms/dist/sveltia-cms.js', 'public/admin/sveltia-cms.js');
