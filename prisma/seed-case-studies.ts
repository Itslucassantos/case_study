/**
 * Case-study drafts, written from each repository's README. They are markdown, and the owner
 * reviews and edits them in the admin before publishing a project.
 */
export type CaseStudyText = {
  context: string;
  process: string;
  challenges: string;
  outcome: string;
};

export type CaseStudySeed = { en: CaseStudyText; pt: CaseStudyText };

export const caseStudies: Record<string, CaseStudySeed> = {
  "product-hunt-clone": {
    en: {
      context:
        "Product Hunt is a good small domain to practise a real product: people browse products ranked by upvotes, filter them by topic and vote for their favourites, while admins publish products and write reviews.\n\nThe goal was a complete full-stack project, with a separate front-end and API, that I could run, test and deploy like a production system.",
      process:
        "- **API:** Express 5 and Prisma 7 over PostgreSQL, organised as a hexagonal architecture (ports and adapters). Lint rules enforce the layer boundaries.\n- **Front-end:** Next.js App Router with Server Components, `next-intl` for English and Portuguese, and `next-themes` for light and dark.\n- **Auth:** Clerk issues the JWTs. The admin role lives in our own database, so revoking it takes effect immediately.\n- **Performance:** Redis caches reads and stores rate limits.",
      challenges:
        "- **Votes under concurrency.** One upvote per user per product, toggled on and off, had to stay correct when the same user clicks quickly. The rule is enforced by the database, not by checking first and writing later.\n- **Optional infrastructure.** Redis is a cache, not a dependency: if it goes down, the API falls back to PostgreSQL and keeps working.\n- **Bilingual topics.** Topics are data, not code, so they carry a name per language and a custom order.",
      outcome:
        "A working product with a public ranking, an admin area, bilingual content and a documented error contract. The architecture rules are checked by lint, so they do not erode over time.",
    },
    pt: {
      context:
        "O Product Hunt é um bom domínio pequeno para praticar um produto real: as pessoas navegam por produtos ordenados por votos, filtram por tópico e votam nos favoritos, enquanto administradores publicam produtos e escrevem análises.\n\nO objetivo era um projeto full-stack completo, com front-end e API separados, que eu pudesse rodar, testar e publicar como um sistema de produção.",
      process:
        "- **API:** Express 5 e Prisma 7 sobre PostgreSQL, organizada em arquitetura hexagonal (ports and adapters). Regras de lint garantem os limites entre as camadas.\n- **Front-end:** Next.js com App Router e Server Components, `next-intl` para inglês e português e `next-themes` para claro e escuro.\n- **Autenticação:** o Clerk emite os JWTs. O papel de administrador fica no nosso banco, então revogá-lo tem efeito imediato.\n- **Desempenho:** o Redis faz cache das leituras e guarda os limites de requisições.",
      challenges:
        "- **Votos com concorrência.** Um voto por usuário em cada produto, ligado e desligado, precisava continuar correto mesmo com cliques rápidos. A regra é garantida pelo banco, e não por verificar antes e gravar depois.\n- **Infraestrutura opcional.** O Redis é um cache, não uma dependência: se cair, a API volta para o PostgreSQL e continua funcionando.\n- **Tópicos bilíngues.** Os tópicos são dados, não código, então têm um nome por idioma e uma ordem personalizada.",
      outcome:
        "Um produto funcional, com ranking público, área administrativa, conteúdo bilíngue e um contrato de erros documentado. As regras de arquitetura são verificadas pelo lint, então não se perdem com o tempo.",
    },
  },

  "covid-19-map-dashboard": {
    en: {
      context:
        "A dashboard that shows COVID-19 data for every country on an interactive world map, with country details, global counters and history charts.\n\nThe front-end and the back-end are independent projects. The front-end never talks to the external data source: it only consumes my API.",
      process:
        "- **Ingestion:** a one-off seed job fetches historical data from a public API and stores per-country totals, a global total and a daily time series in PostgreSQL.\n- **API:** a small read-only REST API on Express 5 and Sequelize, with a layered architecture and a clear dependency rule.\n- **Front-end:** React with an interactive map. Markers, the detail panel, the counters and the charts all come from the API.",
      challenges:
        "- **A data source that ends.** The upstream series stops on 2023-03-09, so there is nothing new to poll. Instead of a scheduler, ingestion is a repeatable seed command, which keeps the API simple.\n- **Isolating the third party.** Keeping the external API out of the front-end means the app keeps working if that service changes or disappears.\n- **Shaping data for the UI.** Map markers, a country panel and time-series charts need different shapes, so the API exposes endpoints designed for each view.",
      outcome:
        "A fast, read-only dashboard backed by data I own. The known limitations are documented in the repository instead of hidden.",
    },
    pt: {
      context:
        "Um painel que mostra dados da COVID-19 de todos os países em um mapa-múndi interativo, com detalhes por país, contadores globais e gráficos históricos.\n\nO front-end e o back-end são projetos independentes. O front-end nunca fala com a fonte de dados externa: ele só consome a minha API.",
      process:
        "- **Ingestão:** um job de seed busca os dados históricos em uma API pública e grava no PostgreSQL os totais por país, um total global e uma série diária.\n- **API:** uma API REST pequena, somente de leitura, em Express 5 e Sequelize, com arquitetura em camadas e uma regra de dependência clara.\n- **Front-end:** React com um mapa interativo. Marcadores, painel de detalhes, contadores e gráficos vêm da API.",
      challenges:
        "- **Uma fonte de dados que termina.** A série original para em 09/03/2023, então não há nada novo para consultar. Em vez de um agendador, a ingestão é um comando de seed repetível, o que mantém a API simples.\n- **Isolar o terceiro.** Manter a API externa fora do front-end faz o app continuar funcionando se esse serviço mudar ou desaparecer.\n- **Adaptar os dados para a interface.** Marcadores do mapa, painel de país e gráficos temporais precisam de formatos diferentes, então a API expõe endpoints pensados para cada tela.",
      outcome:
        "Um painel rápido, somente de leitura, com dados que eu controlo. As limitações conhecidas estão documentadas no repositório, em vez de escondidas.",
    },
  },

  "user-authentication-system": {
    en: {
      context:
        "Several applications should not each reinvent login. This project is a multi-tenant authentication and authorization server, exposed as a GraphQL API, that client applications delegate to.\n\nOne user exists once, but can hold different roles in different client applications.",
      process:
        "- **Domain first:** the model follows DDD, with roles and permissions (`resource:action`) scoped per client application.\n- **Tokens:** short-lived JWT access tokens (HS256, `jose`) that carry the roles resolved for the client used at login, plus opaque refresh tokens stored in Redis with a TTL.\n- **Onboarding:** an admin invites a user by email, and the user sets their own password through a link. No password is ever shared.\n- **Operations:** structured logs, a health check, graceful shutdown, a CORS allowlist and a query depth limit.",
      challenges:
        "- **Refresh token theft.** Refresh tokens rotate on every use, and reusing an old one is detected, which is the signal that a token leaked.\n- **Tenant isolation.** Isolation between client applications is enforced in the GraphQL layer, not left to each resolver to remember.\n- **Side effects.** Domain events decouple things like sending emails from the business rules that trigger them.",
      outcome:
        "A reusable auth service with rate limiting on the sensitive flows, a generated API reference and a test suite, designed so a new client application can be added without code changes.",
    },
    pt: {
      context:
        "Várias aplicações não deveriam reinventar o login cada uma. Este projeto é um servidor de autenticação e autorização multi-tenant, exposto como API GraphQL, ao qual as aplicações cliente delegam essa tarefa.\n\nUm usuário existe uma única vez, mas pode ter papéis diferentes em cada aplicação cliente.",
      process:
        "- **Domínio primeiro:** o modelo segue DDD, com papéis e permissões (`resource:action`) por aplicação cliente.\n- **Tokens:** access tokens JWT de curta duração (HS256, `jose`) com os papéis resolvidos para o cliente usado no login, e refresh tokens opacos guardados no Redis com TTL.\n- **Cadastro:** um administrador convida o usuário por e-mail, e o usuário define a própria senha por um link. Nenhuma senha é compartilhada.\n- **Operação:** logs estruturados, health check, encerramento gracioso, lista de origens permitidas no CORS e limite de profundidade das queries.",
      challenges:
        "- **Roubo de refresh token.** Os refresh tokens são rotacionados a cada uso, e a reutilização de um token antigo é detectada, o que indica que ele vazou.\n- **Isolamento entre tenants.** O isolamento entre aplicações cliente é garantido na camada GraphQL, e não deixado para cada resolver lembrar.\n- **Efeitos colaterais.** Eventos de domínio separam coisas como o envio de e-mails das regras de negócio que os disparam.",
      outcome:
        "Um serviço de autenticação reutilizável, com limite de requisições nos fluxos sensíveis, referência da API gerada e testes, pensado para que uma nova aplicação cliente seja adicionada sem mudar código.",
    },
  },

  "app-tasks": {
    en: {
      context:
        "A habit and streak tracker. People create recurring tasks (daily, weekly, monthly or yearly), and every time they complete all the tasks due in the current period, their streak grows.\n\nIt is a mobile app built with React Native and Expo, backed by its own REST API.",
      process:
        "- **API:** NestJS 11 with a modular structure (controllers, services, Prisma), PostgreSQL 16 and JWT authentication. Swagger documents it at `/swagger`.\n- **Data model:** `User`, `Task` with a frequency, and `TaskCompletion`, which is unique per task and period.\n- **Delivery:** the whole stack runs with Docker Compose.",
      challenges:
        '- **Defining a period.** "Done today" or "done this week" depends on the task\'s frequency, so completions are tied to a period, and the database prevents counting the same period twice.\n- **When a streak grows.** The streak only increases when every task due in the period is complete, so the rule is evaluated on the server, not trusted from the app.',
      outcome:
        "A small but complete product: mobile client, documented API, containerised setup and a streak rule that stays correct no matter how often the app is opened.",
    },
    pt: {
      context:
        "Um app de hábitos e sequências. As pessoas criam tarefas recorrentes (diárias, semanais, mensais ou anuais), e sempre que concluem todas as tarefas do período atual, a sequência cresce.\n\nÉ um app mobile feito com React Native e Expo, com sua própria API REST.",
      process:
        "- **API:** NestJS 11 com estrutura modular (controllers, services, Prisma), PostgreSQL 16 e autenticação JWT. O Swagger a documenta em `/swagger`.\n- **Modelo de dados:** `User`, `Task` com uma frequência e `TaskCompletion`, que é único por tarefa e período.\n- **Entrega:** toda a stack roda com Docker Compose.",
      challenges:
        '- **Definir um período.** "Feito hoje" ou "feito nesta semana" depende da frequência da tarefa, então as conclusões são ligadas a um período, e o banco impede contar o mesmo período duas vezes.\n- **Quando a sequência cresce.** A sequência só aumenta quando todas as tarefas do período estão concluídas, então a regra é avaliada no servidor, e não confiada ao app.',
      outcome:
        "Um produto pequeno, mas completo: cliente mobile, API documentada, ambiente em contêineres e uma regra de sequência que continua correta não importa quantas vezes o app seja aberto.",
    },
  },

  "wiki-for-fans": {
    en: {
      context:
        "A fan wiki where you search for a movie or TV series and see its details, its characters and information about both. You can favourite titles to watch later, review what you searched before and delete entries from that history.\n\nThe data comes from the TMDB API.",
      process:
        "- **Front-end:** Next.js 16 with React Query for server state and Tailwind 4 for styling.\n- **Back-end:** an Express API with Prisma and PostgreSQL that talks to TMDB and stores favourites and search history.\n- **Setup:** Docker support and an `.env.example`, so the project starts in a few commands.",
      challenges:
        "- **A third-party API as the source.** The back-end sits between the app and TMDB, so the API key stays on the server and the front-end gets one stable contract.\n- **Server state in the UI.** Search results, favourites and history change independently, and React Query keeps them in sync without hand-written loading and cache logic.",
      outcome:
        "A responsive search experience with persistent favourites and history, built on a clear split between the front-end, my API and the external data provider.",
    },
    pt: {
      context:
        "Uma wiki de fãs em que você busca um filme ou série e vê seus detalhes, seus personagens e informações sobre ambos. Dá para favoritar títulos para assistir depois, rever o que já foi pesquisado e apagar itens desse histórico.\n\nOs dados vêm da API do TMDB.",
      process:
        "- **Front-end:** Next.js 16 com React Query para o estado do servidor e Tailwind 4 para o estilo.\n- **Back-end:** uma API Express com Prisma e PostgreSQL que conversa com o TMDB e guarda favoritos e histórico de buscas.\n- **Configuração:** suporte a Docker e um `.env.example`, para o projeto subir em poucos comandos.",
      challenges:
        "- **Uma API de terceiros como fonte.** O back-end fica entre o app e o TMDB, então a chave da API fica no servidor e o front-end recebe um contrato estável.\n- **Estado do servidor na interface.** Resultados de busca, favoritos e histórico mudam de forma independente, e o React Query os mantém sincronizados sem lógica manual de carregamento e cache.",
      outcome:
        "Uma experiência de busca responsiva, com favoritos e histórico persistentes, construída sobre uma separação clara entre o front-end, a minha API e o provedor de dados externo.",
    },
  },

  "slack-pr-notifications": {
    en: {
      context:
        "Teams want to know when a pull request is opened, merged, approved or rejected without watching GitHub all day. This is a GitHub Action that posts those events to a Slack channel, and each repository can use its own token, channel and message settings.",
      process:
        "- **Input:** the action reads everything from the event payload (PR number, title, author, branch, link and status), so it needs no checkout, no `npm install` and no GitHub token.\n- **Filtering:** an `events` input lists the statuses that should notify. Anything else is ignored.\n- **Output:** a message posted with the Slack API, with the settings exposed as documented inputs and outputs.\n- **Docs:** a quick start, examples and a troubleshooting section.",
      challenges:
        "- **Secrets and forks.** Pull requests from forks receive no secrets, so the documented workflow skips them instead of failing.\n- **Zero setup cost.** Avoiding a checkout and extra tokens keeps the action fast and reduces the permissions it needs.\n- **Clear failure modes.** Common Slack mistakes, such as the bot not being in the channel, are listed with fixes.",
      outcome:
        "A small, reusable action that any repository can adopt in a few minutes, with minimal permissions and documentation that covers the real setup problems.",
    },
    pt: {
      context:
        "Os times querem saber quando um pull request é aberto, mesclado, aprovado ou rejeitado sem ficar olhando o GitHub o dia todo. Esta é uma GitHub Action que envia esses eventos para um canal do Slack, e cada repositório pode usar o próprio token, canal e configurações de mensagem.",
      process:
        "- **Entrada:** a action lê tudo do payload do evento (número do PR, título, autor, branch, link e status), então não precisa de checkout, de `npm install` nem de token do GitHub.\n- **Filtro:** um input `events` lista os status que devem notificar. O resto é ignorado.\n- **Saída:** uma mensagem enviada pela API do Slack, com as configurações expostas como inputs e outputs documentados.\n- **Documentação:** um guia rápido, exemplos e uma seção de solução de problemas.",
      challenges:
        "- **Segredos e forks.** Pull requests de forks não recebem segredos, então o workflow documentado os ignora em vez de falhar.\n- **Custo zero de configuração.** Evitar o checkout e tokens extras deixa a action rápida e reduz as permissões necessárias.\n- **Falhas claras.** Erros comuns do Slack, como o bot não estar no canal, estão listados com a correção.",
      outcome:
        "Uma action pequena e reutilizável, que qualquer repositório adota em poucos minutos, com permissões mínimas e documentação que cobre os problemas reais de configuração.",
    },
  },
};
