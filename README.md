# Quixeramobim Agora

**[Abrir o Quixeramobim Agora](https://rondineley.github.io/quixeramobim_agora_site/)** · [Empregos em Quixeramobim](https://rondineley.github.io/quixeramobim_agora_site/#/tema/empregos)

A edição pública no GitHub Pages lê [edition.json](edition.json) da branch main. O [GitHub Actions](https://github.com/rondineley/quixeramobim_agora_site/actions/workflows/edicao.yml) executa a rotina todos os dias às **9h de Quixeramobim** (12h UTC). O horário de início pode variar com a fila do GitHub. A coleta independe de visitas. O site consulta a edição ao abrir e a cada 15 minutos enquanto estiver aberto. As vagas e o mural também são consultados diretamente a cada duas horas.

A edição reúne boletins municipais, vagas do IDT/SINE e manchetes do [veículo regional](https://quixeramobimagora.com.br/), com crédito, imagem e link para a reportagem original. A data da edição é distinta da data de cada matéria. Se as duas fontes de notícias falharem, a edição anterior permanece disponível.

Para executar manualmente, use **Run workflow** em Actions. Para testar localmente, use Node 24 e execute `node daily.mjs` e `node build-pages.mjs`. O segundo comando gera o index.html da branch gh-pages. A atualização do conteúdo diário dispensa recompilar a interface.

## Versão alternativa em Cloudflare Workers

Portal independente de boletins municipais do Sertão Central do Ceará. Na versão para Workers, a capa, as editorias, a busca e as notícias são renderizadas no servidor e funcionam sem JavaScript no navegador.

![Capa do portal em uma tela de computador](desktop.webp)

<details>
<summary>Ver a versão para celular</summary>

<img src="mobile.webp" width="390" alt="Capa do Quixeramobim Agora no celular">

</details>

## Como os boletins são gerados

A primeira visita inicia um alarme do Durable Object que se repete a cada duas horas. O Worker consulta a [Prefeitura](https://www.quixeramobim.ce.gov.br/informa.php) e a [Secretaria de Desenvolvimento Econômico](https://www.quixeramobim.ce.gov.br/secretaria.php?sec=22). O coletor verifica até 18 publicações por rodada e identifica cada uma pelo código municipal. Só entram registros com data encontrada na página de origem. A seleção, as manchetes e os textos curtos usam regras e dados da fonte. O portal não faz apuração independente.

O Durable Object mantém os 100 registros mais recentes. A primeira carga usa as 12 publicações de novembro e dezembro de 2026 em `seed.json`. Se a listagem falhar, o arquivo armazenado é preservado. Mudanças no HTML da Prefeitura podem exigir ajustes em `news.mjs`. Confirme retificações na fonte, pois alterações apenas no corpo de uma publicação já cadastrada não são detectadas.

## Rodar e testar

Com Node.js 22 ou superior, execute na raiz do repositório.

```sh
node --test test.mjs jobs.test.mjs stories.test.mjs
node local.mjs
```

Abra http://127.0.0.1:8787. Para buscar novos itens na inicialização e a cada duas horas, use `node local.mjs --refresh`. O servidor local mantém os dados em memória.

## Cloudflare Workers

```sh
npx wrangler@4 login
npx wrangler@4 deploy --dry-run
npx wrangler@4 deploy
```

A configuração está em `wrangler.jsonc`. Confira a rota pública, o alarme e o armazenamento após publicar. As rotas de descoberta são `/feed.xml`, `/robots.txt` e `/sitemap.xml`.

## Revisão do projeto

A versão inicial em `qxbim site/` permanece como referência histórica e não é servida pelo Worker. Ela repetia exemplos fictícios na paginação, registrava assinaturas apenas por alerta e carregava código da capa no formulário administrativo sem verificar os elementos. A versão atual dispensa esses formulários e usa links permanentes, títulos por página, URLs canônicas, Open Graph e dados estruturados. As ilustrações vetoriais e fontes do sistema dispensam downloads externos.

## Empregos em Quixeramobim

[Ver a seção de empregos](https://rondineley.github.io/quixeramobim_agora_site/#/tema/empregos) · [Consultar diretamente o IDT/SINE](https://vagas.idt.org.br/?municipio=Quixeramobim)

O coletor usa o quadro público do IDT/SINE, filtra pelo município de trabalho e identifica ofertas pelo código oficial. Cada consulta válida substitui a lista anterior. Se a fonte falhar, preserva a última coleta e oculta ofertas com sete dias ou mais. A cópia inicial em `vacancies.json` segue o mesmo prazo. A disponibilidade pode mudar antes da próxima consulta. Os avisos da Prefeitura aparecem em uma lista separada. O mural do Instagram recebe imagens de anúncios autorizados pela [pasta stories](stories/README.md). [Enviar imagens](https://github.com/rondineley/quixeramobim_agora_site/upload/main/stories). A primeira consulta ocorre após a primeira visita, com atualização a cada duas horas. O site não acessa diretamente o perfil de terceiros.
