# Quixeramobim Agora

**[Acessar a prévia temporária do Quixeramobim Agora](https://quixeramobim-agora.jolly-cinnamon.workers.dev)** · A Cloudflare pode solicitar verificação no navegador. O endereço pode expirar.

Portal independente de boletins municipais do Sertão Central do Ceará. A capa, as editorias, a busca e as notícias são renderizadas no servidor e funcionam sem JavaScript no navegador.

![Capa do portal em uma tela de computador](desktop.webp)

<details>
<summary>Ver a versão para celular</summary>

<img src="mobile.webp" width="390" alt="Capa do Quixeramobim Agora no celular">

</details>

## Como os boletins são gerados

O Worker consulta a [página de notícias da Prefeitura](https://www.quixeramobim.ce.gov.br/informa.php) no minuto 17 de cada hora. A primeira visita após uma hora sem tentativas também inicia uma coleta em segundo plano. Isso permite atualizar o arquivo em prévias sem cron. O coletor verifica até 12 publicações por rodada e identifica cada uma pelo código municipal. Só entram registros com data encontrada na página de origem. A seleção, as manchetes e os textos curtos usam regras e dados da fonte. O portal não faz apuração independente.

O Durable Object mantém os 100 registros mais recentes. A primeira carga usa as 12 publicações de novembro e dezembro de 2026 em `seed.json`. Se a listagem falhar, o arquivo armazenado é preservado. Mudanças no HTML da Prefeitura podem exigir ajustes em `news.mjs`. Confirme retificações na fonte, pois alterações apenas no corpo de uma publicação já cadastrada não são detectadas.

## Rodar e testar

Com Node.js 22 ou superior, execute na raiz do repositório.

```sh
node --test test.mjs
node local.mjs
```

Abra http://127.0.0.1:8787. Para buscar novos itens na inicialização, use `node local.mjs --refresh`. O servidor local mantém os dados em memória.

## Cloudflare Workers

```sh
npx wrangler@4 login
npx wrangler@4 deploy --dry-run
npx wrangler@4 deploy
```

A configuração está em `wrangler.jsonc`. Confira a rota pública, o cron e o armazenamento após publicar. As rotas de descoberta são `/feed.xml`, `/robots.txt` e `/sitemap.xml`.

## Revisão do projeto

A versão inicial em `qxbim site/` permanece como referência histórica e não é servida pelo Worker. Ela repetia exemplos fictícios na paginação, registrava assinaturas apenas por alerta e carregava código da capa no formulário administrativo sem verificar os elementos. A versão atual dispensa esses formulários e usa links permanentes, títulos por página, URLs canônicas, Open Graph e dados estruturados. As ilustrações vetoriais e fontes do sistema dispensam downloads externos.

## Empregos

A página `/tema/empregos` aponta para [@empregosquixeramobim](https://www.instagram.com/empregosquixeramobim/). Para importar anúncios, configure no Worker permanente os segredos `IG_USER_ID` e `META_TOKEN` com a identificação da conta profissional que realiza a consulta e um token autorizado para Business Discovery via Facebook Login. Não use o ID do perfil consultado. O perfil de terceiros precisa ser elegível. Não salve credenciais no repositório.

Após a configuração, a primeira visita inicia um alarme do Durable Object que se repete a cada duas horas, independentemente de novas visitas. A consulta considera as 50 publicações mais recentes e exibe trechos de legendas com sinais de vagas em Quixeramobim dos últimos sete dias. Não há leitura de imagens ou garantia de disponibilidade. Em caso de falha da API, os anúncios salvos continuam sujeitos ao limite de sete dias. Confira os logs do Worker e a validade do token.

Execute `node --test test.mjs jobs.test.mjs` para testar com dados simulados.
