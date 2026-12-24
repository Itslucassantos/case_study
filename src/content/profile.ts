import type { Locale } from "@/modules/portfolio/domain/value-objects/locale";

/** Facts about the owner that are not translated. Translatable text lives in `messages/*.json`. */
export const profile = {
  name: "Lucas Santos",
  githubUrl: "https://github.com/Itslucassantos",
  /** Files in `public/cv/`. The download buttons stay hidden until a file exists. */
  cv: {
    en: { file: "lucas-santos-cv-en.pdf" },
    pt: { file: "lucas-santos-cv-pt.pdf" },
  } satisfies Record<Locale, { file: string }>,
  technologies: {
    "Languages and backend": [
      "Java",
      "Spring Boot",
      "TypeScript",
      "JavaScript",
      "Node.js",
      "Express",
      "NestJS",
      "REST",
      "GraphQL",
      "Moleculer.js",
      "NATS",
      "BullMQ",
      "Sequelize",
      "Mongoose",
      "JWT and RBAC",
    ],
    Frontend: [
      "React",
      "Next.js",
      "Vite",
      "TanStack Query",
      "Material UI",
      "Tailwind CSS",
      "Redux",
      "React Native",
      "TanStack Router",
      "Zustand",
      "React Hook Form",
      "Zod",
      "i18next",
    ],
    Databases: ["PostgreSQL", "MongoDB", "Redis"],
    DevOps: ["Docker", "Kubernetes", "GitHub Actions", "GitOps", "Docker Compose"],
    "Dev and testing": [
      "Git",
      "GitHub",
      "Bitbucket",
      "Postman",
      "JUnit",
      "Mockito",
      "Jest",
      "Vitest",
      "Testing Library",
      "ESLint",
      "Prettier",
    ],
  },
} as const;

/** Scrolling strip under the hero: the stack and the practices behind the projects. */
export const marqueeItems = [
  "TypeScript",
  "Clean Architecture",
  "Node.js",
  "DDD",
  "React",
  "Hexagonal Architecture",
  "Next.js",
  "Microservices",
  "NestJS",
  "Event-driven",
  "PostgreSQL",
  "REST",
  "GraphQL",
  "Redis",
  "Docker",
  "CI/CD",
  "Prisma",
  "RBAC",
] as const;

export const technologyCount = Object.values(profile.technologies).reduce(
  (total, group) => total + group.length,
  0,
);
