# Site da RS ATIVOS

Site institucional em [Astro](https://astro.build). Gera páginas estáticas, que funcionam em qualquer hospedagem.

## Rodar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera a pasta dist/, que é o que vai para a hospedagem
npm run check    # confere os tipos
```

Precisa do Node 22.23.4 ou mais novo.

## Onde mudar cada coisa

| O quê | Onde |
| --- | --- |
| Textos da página inicial | `src/data/home.json` |
| WhatsApp, e-mail, LinkedIn e destino dos leads | `src/data/contato.json` |
| Artigos do RS Insights | `src/content/insights/*.md` |
| Fotos | `src/assets/fotos/` (`hero`, `trabalho` e `fundador`, em jpg, png ou webp) |
| Cores e tipografia | início de `src/styles/global.css` |
| Política de privacidade | `src/pages/privacidade.astro` |

Se uma foto não existir, a seção se ajusta sem ela.

## Painel de edição

Em `/admin/` há um painel ([Sveltia CMS](https://github.com/sveltia/sveltia-cms)) para escrever artigos e mudar textos sem mexer em código. Entre com um token do GitHub que tenha permissão de escrita em conteúdo neste repositório. Cada gravação cria um commit em `main`. O site só muda no ar depois de um novo build, então vale usar uma hospedagem que publique a cada commit.

## Publicar na KingHost

1. `npm run build` gera a pasta `dist/`.
2. Envie o conteúdo de `dist/`, incluindo o arquivo `.htaccess`, para a pasta `www` da hospedagem, por FTP ou WebFTP.

O e-mail do domínio não depende desses arquivos.

## Formulário de contato

1. Com `formEndpoint` preenchido, os dados são enviados por POST, em JSON, para esse endereço. Hoje é `/contato.php`, que envia por e-mail usando o servidor da hospedagem. Destino e remetente ficam no início de `public/contato.php`, e o remetente precisa ser uma conta que exista no domínio. No `npm run dev` o PHP não roda e o formulário mostra a saída pelo WhatsApp.
2. Sem `formEndpoint`, o visitante recebe a mensagem pronta para enviar pelo WhatsApp ou, se não houver número, por e-mail.
3. Sem nenhum dos três, o site avisa que o envio não está ativo.

O WhatsApp vai só com números, com 55 e DDD, por exemplo `5562900000000`. Os valores também podem vir de variáveis de ambiente (veja `.env.example`).

## Sobre as imagens

`hero.jpg` e `trabalho.jpg` foram geradas por Inteligência Artificial. Não retratam clientes nem pessoas da equipe. Para trocar, substitua os arquivos mantendo os nomes. Depois de trocar, ajuste as descrições (`alt`) em `src/pages/index.astro`.
