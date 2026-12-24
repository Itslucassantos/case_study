import type { ProjectInput } from "@/modules/portfolio/domain/entities/project";

export const projectInput = (overrides: Partial<ProjectInput> = {}): ProjectInput => ({
  id: "p1",
  slug: "demo-project",
  translations: {
    en: { title: "Demo Project", description: "A demo" },
    pt: { title: "Projeto Demo", description: "Uma demo" },
  },
  features: [{ text: { en: "One", pt: "Um" } }, { text: { en: "Two" } }, { text: { en: "Three" } }],
  techStack: [{ name: "Prisma", howItWasUsed: { en: "ORM" } }],
  links: [{ kind: "REPO", url: "https://github.com/owner/demo" }],
  ...overrides,
});
