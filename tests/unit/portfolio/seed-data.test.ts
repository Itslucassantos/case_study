import { describe, expect, it } from "vitest";
import { Project } from "@/modules/portfolio/domain/entities/project";
import { projects } from "../../../prisma/seed-data";

describe("seed data", () => {
  it.each(projects)("$slug satisfies the rules for publishing", (seed) => {
    const project = Project.create({
      id: seed.slug,
      slug: seed.slug,
      translations: {
        en: { title: seed.title.en, description: seed.description.en },
        pt: { title: seed.title.pt, description: seed.description.pt },
      },
      features: seed.features.map((text) => ({ text })),
      techStack: seed.techStack,
      links: seed.links.map((l) => ({
        kind: l.kind,
        url: `https://github.com/Itslucassantos/${l.repo}`,
      })),
      videoUrl: seed.videoUrl,
    });
    expect(project.publish().published).toBe(true);
  });
});
