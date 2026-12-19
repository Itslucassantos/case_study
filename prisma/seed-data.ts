import type { LinkKind } from "../src/generated/prisma/enums";

export type Text = { en: string; pt: string };

export type SeedProject = {
  slug: string;
  videoUrl?: string;
  title: Text;
  description: Text;
  links: { kind: LinkKind; repo: string }[];
  features: [Text, Text, Text];
  techStack: { name: string; howItWasUsed: Text }[];
};

const t = (en: string, pt: string): Text => ({ en, pt });
const stack = (name: string, en: string, pt: string) => ({ name, howItWasUsed: t(en, pt) });

export const projects: SeedProject[] = [
  {
    slug: "product-hunt-clone",
    videoUrl:
      "https://drive.google.com/file/d/1l5RupI_AJk0IOCgaUTkh2DUqEVefegto/view?usp=drive_link",
    title: t("Product Hunt Clone", "Clone do Product Hunt"),
    description: t(
      "A Product Hunt style site where people browse products ranked by upvotes, filter them by topic and vote for their favourites.",
      "Um site no estilo do Product Hunt, onde as pessoas navegam por produtos ordenados por votos, filtram por tópico e votam nos favoritos.",
    ),
    links: [
      { kind: "REPO_FRONTEND", repo: "product-hunt-clone-front-end" },
      { kind: "REPO_BACKEND", repo: "product-hunt-clone-backend" },
    ],
    features: [
      t(
        "One upvote per user per product, safe under concurrent clicks",
        "Um voto por usuário em cada produto, seguro mesmo com cliques simultâneos",
      ),
      t(
        "Admin area to publish products, write reviews and curate bilingual topics",
        "Área administrativa para publicar produtos, escrever análises e organizar tópicos bilíngues",
      ),
      t(
        "English and Portuguese interface with light and dark themes",
        "Interface em inglês e português, com temas claro e escuro",
      ),
    ],
    techStack: [
      stack(
        "Next.js",
        "App Router front-end with Server Components, next-intl and next-themes.",
        "Front-end com App Router, Server Components, next-intl e next-themes.",
      ),
      stack(
        "Express",
        "REST API built with a hexagonal architecture enforced by lint rules.",
        "API REST com arquitetura hexagonal garantida por regras de lint.",
      ),
      stack(
        "PostgreSQL",
        "Stores products, topics, votes and reviews through Prisma 7.",
        "Armazena produtos, tópicos, votos e análises por meio do Prisma 7.",
      ),
      stack(
        "Redis",
        "Optional cache and rate-limit store; the API keeps working without it.",
        "Cache opcional e controle de limite de requisições; a API continua funcionando sem ele.",
      ),
    ],
  },
  {
    slug: "covid-19-map-dashboard",
    videoUrl:
      "https://drive.google.com/file/d/1ivxAJFSLdCYf5vN8-E1i2BlGt-Rjezah/view?usp=drive_link",
    title: t("COVID-19 Map Dashboard", "Painel com Mapa da COVID-19"),
    description: t(
      "An interactive world map of COVID-19 statistics, with country details, global comparison and historical charts.",
      "Um mapa-múndi interativo com estatísticas da COVID-19, detalhes por país, comparação global e gráficos históricos.",
    ),
    links: [
      { kind: "REPO_FRONTEND", repo: "covid-19-map-dashboard-front-end" },
      { kind: "REPO_BACKEND", repo: "covid-19-map-dashboard-backend" },
    ],
    features: [
      t(
        "Clickable map with markers sized by cases, deaths or cases per million",
        "Mapa clicável com marcadores proporcionais a casos, mortes ou casos por milhão",
      ),
      t(
        "Country against global comparison over 7, 30 or 90 days",
        "Comparação entre país e mundo em períodos de 7, 30 ou 90 dias",
      ),
      t(
        "Charts for cumulative growth and daily new cases with a 7-day average",
        "Gráficos de crescimento acumulado e de novos casos diários com média de 7 dias",
      ),
    ],
    techStack: [
      stack(
        "React",
        "Vite single-page app with Leaflet maps, Recharts and TanStack Query.",
        "Aplicação de página única em Vite com mapas Leaflet, Recharts e TanStack Query.",
      ),
      stack(
        "Express",
        "Read-only REST API organised in Clean Architecture layers.",
        "API REST somente de leitura organizada em camadas de Clean Architecture.",
      ),
      stack(
        "PostgreSQL",
        "Holds country totals and daily series loaded from a public data source with Sequelize.",
        "Guarda os totais por país e as séries diárias carregadas de uma fonte pública com Sequelize.",
      ),
      stack(
        "GitHub Actions",
        "Runs lint, type checks, tests and the build.",
        "Executa lint, checagem de tipos, testes e build.",
      ),
    ],
  },
  {
    slug: "user-authentication-system",
    title: t("User Authentication System", "Sistema de Autenticação de Usuários"),
    description: t(
      "A multi-tenant authentication and authorization server that client applications use for login, user management and role-based access.",
      "Um servidor multi-tenant de autenticação e autorização que aplicações clientes usam para login, gestão de usuários e controle de acesso por papéis.",
    ),
    links: [{ kind: "REPO", repo: "user-authentication-system" }],
    features: [
      t(
        "Different roles and permissions per client application",
        "Papéis e permissões diferentes em cada aplicação cliente",
      ),
      t(
        "Invitation-based onboarding, where users set their own password",
        "Cadastro por convite, em que o próprio usuário define a senha",
      ),
      t(
        "Refresh token rotation with reuse detection",
        "Rotação de refresh tokens com detecção de reutilização",
      ),
    ],
    techStack: [
      stack(
        "GraphQL",
        "Apollo Server on Express 5, with authorization through an @auth directive.",
        "Apollo Server sobre Express 5, com autorização por uma diretiva @auth.",
      ),
      stack(
        "PostgreSQL",
        "Stores users, client applications, roles and permissions through Sequelize.",
        "Armazena usuários, aplicações clientes, papéis e permissões por meio do Sequelize.",
      ),
      stack(
        "Redis",
        "Keeps refresh tokens with native expiry and backs rate limiting.",
        "Mantém os refresh tokens com expiração nativa e sustenta o limite de requisições.",
      ),
      stack(
        "TypeScript",
        "Domain-Driven Design with domain events and more than 300 unit tests.",
        "Domain-Driven Design com eventos de domínio e mais de 300 testes unitários.",
      ),
    ],
  },
  {
    slug: "app-tasks",
    title: t("App Tasks", "App Tasks"),
    description: t(
      "A mobile habit tracker for recurring tasks that keeps a streak of completed periods.",
      "Um aplicativo de hábitos para tarefas recorrentes que mantém uma sequência de períodos concluídos.",
    ),
    links: [
      { kind: "REPO_FRONTEND", repo: "app-tasks-front-end" },
      { kind: "REPO_BACKEND", repo: "app-tasks-backend" },
    ],
    features: [
      t(
        "Daily, weekly, monthly and yearly recurring tasks",
        "Tarefas recorrentes diárias, semanais, mensais e anuais",
      ),
      t(
        "Streak counter and real-time progress bar",
        "Contador de sequência e barra de progresso em tempo real",
      ),
      t(
        "Instant task completion with automatic rollback on failure",
        "Conclusão imediata de tarefas, com reversão automática em caso de falha",
      ),
    ],
    techStack: [
      stack(
        "React Native",
        "Expo app with file-based navigation through Expo Router.",
        "Aplicativo Expo com navegação baseada em arquivos pelo Expo Router.",
      ),
      stack(
        "NestJS",
        "REST API with JWT authentication and Swagger documentation.",
        "API REST com autenticação JWT e documentação Swagger.",
      ),
      stack(
        "PostgreSQL",
        "Stores users, tasks and completions through Prisma 7.",
        "Armazena usuários, tarefas e conclusões por meio do Prisma 7.",
      ),
      stack(
        "Docker",
        "Docker Compose runs the API and its database.",
        "O Docker Compose executa a API e o banco de dados.",
      ),
    ],
  },
  {
    slug: "wiki-for-fans",
    title: t("Wiki for Fans", "Wiki for Fans"),
    description: t(
      "A fan wiki to search for movies and TV shows, explore their details and cast, and keep favorites.",
      "Uma wiki para fãs buscarem filmes e séries, explorarem detalhes e elenco e guardarem favoritos.",
    ),
    links: [
      { kind: "REPO_FRONTEND", repo: "wiki-for-fans-front-end" },
      { kind: "REPO_BACKEND", repo: "wiki-for-fans-backend" },
    ],
    features: [
      t(
        "Search movies and TV shows from the header",
        "Busca de filmes e séries direto no cabeçalho",
      ),
      t(
        "Detail pages for titles, cast and characters",
        "Páginas de detalhes de títulos, elenco e personagens",
      ),
      t(
        "Favorites and a library of past searches",
        "Favoritos e uma biblioteca das buscas anteriores",
      ),
    ],
    techStack: [
      stack(
        "Next.js",
        "App Router front-end styled with Tailwind CSS 4.",
        "Front-end com App Router estilizado com Tailwind CSS 4.",
      ),
      stack(
        "TanStack Query",
        "Fetches and caches the library and detail data.",
        "Busca e armazena em cache os dados da biblioteca e dos detalhes.",
      ),
      stack(
        "Express",
        "API that looks titles up on TMDB and saves them on the first search.",
        "API que consulta os títulos no TMDB e os salva na primeira busca.",
      ),
      stack(
        "PostgreSQL",
        "Stores searched titles and favorites through Prisma.",
        "Armazena os títulos buscados e os favoritos por meio do Prisma.",
      ),
    ],
  },
  {
    slug: "slack-pr-notifications",
    title: t("Slack PR Notifications", "Notificações de PR no Slack"),
    description: t(
      "A customizable GitHub Action that posts a Slack message when a pull request changes status.",
      "Uma GitHub Action customizável que publica uma mensagem no Slack quando um pull request muda de status.",
    ),
    links: [{ kind: "REPO", repo: "customizable_github_action" }],
    features: [
      t(
        "Covers opened, closed, merged, approved and rejected pull requests",
        "Cobre pull requests abertos, fechados, mesclados, aprovados e rejeitados",
      ),
      t(
        "Each repository sets its own Slack token, channel and message",
        "Cada repositório define seu próprio token, canal e mensagem do Slack",
      ),
      t(
        "Reads the event payload, with no checkout, install step or GitHub token",
        "Lê os dados do evento, sem checkout, instalação ou token do GitHub",
      ),
    ],
    techStack: [
      stack(
        "GitHub Actions",
        "Triggered by pull request and pull request review events.",
        "Acionada por eventos de pull request e de revisão de pull request.",
      ),
      stack(
        "TypeScript",
        "Action code bundled into a single distributable file with ncc.",
        "Código da action empacotado em um único arquivo distribuível com ncc.",
      ),
      stack(
        "Slack API",
        "Sends the message with the Slack Web API client.",
        "Envia a mensagem com o cliente da Slack Web API.",
      ),
    ],
  },
];
