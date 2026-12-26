# Site da RS ATIVOS

Site institucional de várias páginas em [Astro](https://astro.build). Gera arquivos estáticos, que funcionam em qualquer hospedagem.

## Rodar

```bash
npm install
npm run dev      # http://localhost:4321
npm run build    # gera a pasta dist/, que é o que vai para a hospedagem
npm run previa   # igual ao build, mostrando os espaços que aguardam material real
npm run check    # confere os tipos
```

Precisa do Node 22.23.4 ou mais novo.

## Páginas

Início, Sobre nós, Serviços (com uma página para cada um dos quatro), Resultados, Insights, Contato e Privacidade.

## Onde mudar cada coisa

| O quê | Onde |
| --- | --- |
| Textos do início e o método | `src/data/home.json` |
| História, manifesto, fundador e equipe | `src/data/sobre.json` |
| Os quatro serviços | `src/data/servicos.json` |
| Números, casos e depoimentos | `src/data/resultados.json` |
| WhatsApp, e-mail, LinkedIn, agenda, Analytics e destino dos leads | `src/data/contato.json` |
| Artigos | `src/content/insights/*.md` |
| Fotos | `src/assets/fotos/` |
| Cores, tipografia e espaçamento | início de `src/styles/global.css` |

## Casos, depoimentos, equipe e indicadores

As listas `casos`, `depoimentos`, `indicadores` e `equipe` começam vazias, e o site publicado oculta o que está vazio. Preencha somente com material autorizado:

```json
"depoimentos": [{ "texto": "", "nome": "", "cargo": "" }],
"casos": [{ "setor": "", "titulo": "", "desafio": "", "solucao": "", "resultado": "" }],
"indicadores": [{ "valor": "", "titulo": "", "contexto": "", "rotuloAntes": "", "antes": 0, "rotuloDepois": "", "depois": 0 }],
"equipe": [{ "nome": "", "cargo": "", "texto": "" }]
```

## Painel de edição

Em `/admin/` há um painel ([Sveltia CMS](https://github.com/sveltia/sveltia-cms)) para escrever artigos e mudar textos sem mexer em código. Entre com um token do GitHub que tenha permissão de escrita em conteúdo neste repositório. Cada gravação cria um commit em `main`. O site no ar só muda depois de um novo build.

## Formulário

Os dados são enviados por POST, em JSON, para `formEndpoint`. Hoje é `/contato.php`, que envia por e-mail usando o servidor da hospedagem. Destino e remetente ficam no início de `public/contato.php`, e o remetente precisa ser uma conta que exista no domínio. No `npm run dev` o PHP não roda, e o formulário oferece o envio pelo WhatsApp.

Um link como `/contato/#geracao-de-valor` abre o formulário com o assunto já marcado. Se `agenda` tiver o link de uma agenda online, ele substitui a sugestão de dia e período.

## Google Analytics

Preencha `ga4` com o código da propriedade (`G-...`). O script só carrega depois que o visitante aceita os cookies. São registrados os eventos `generate_lead`, `whatsapp`, `linkedin`, `compartilhar_linkedin` e `agenda`.

## Publicar na KingHost

1. `npm run build` gera a pasta `dist/`.
2. Baixe uma cópia do que está hoje na pasta `www`.
3. Envie o conteúdo de `dist/`, incluindo o arquivo `.htaccess`, para `www`, por FTP ou WebFTP.

O e-mail do domínio não depende desses arquivos.

## Imagens

`mesa.jpg` foi gerada por Inteligência Artificial e não retrata clientes nem a equipe. Se for trocada, ajuste em `src/pages/index.astro` o ponto de onde saem as linhas da abertura (a ponta do lápis).
