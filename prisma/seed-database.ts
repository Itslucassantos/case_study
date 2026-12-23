import { hash } from "bcryptjs";
import type { PrismaClient } from "../src/generated/prisma/client";
import { caseStudies } from "./seed-case-studies";
import { projects, type SeedProject, type Text } from "./seed-data";

const GITHUB = "https://github.com/Itslucassantos";

/** One translation row per locale, built from the bilingual texts. */
const translate = <T>(row: (locale: keyof Text) => T) => ({
  create: (["en", "pt"] as const).map((locale) => ({ locale, ...row(locale) })),
});

function caseStudyFor(slug: string) {
  const study = caseStudies[slug];
  if (!study) return undefined;
  return {
    create: {
      translations: translate((l) => ({ ...study[l] })),
    },
  };
}

function toProject(project: SeedProject, order: number) {
  return {
    slug: project.slug,
    videoUrl: project.videoUrl,
    order,
    published: false, // the owner reviews each draft before publishing it
    translations: translate((l) => ({
      title: project.title[l],
      description: project.description[l],
    })),
    caseStudy: caseStudyFor(project.slug),
    links: {
      create: project.links.map(({ kind, repo }, i) => ({
        kind,
        url: `${GITHUB}/${repo}`,
        order: i,
      })),
    },
    features: {
      create: project.features.map((feature, i) => ({
        order: i,
        translations: translate((l) => ({ text: feature[l] })),
      })),
    },
    techStack: {
      create: project.techStack.map((item, i) => ({
        name: item.name,
        order: i,
        translations: translate((l) => ({ howItWasUsed: item.howItWasUsed[l] })),
      })),
    },
  };
}

/**
 * Creates the admin user and the portfolio projects. Safe to run again: rows that already exist
 * are left untouched, so edits made in the admin are never overwritten.
 */
export async function seedDatabase(
  prisma: PrismaClient,
  admin: { email: string; password: string },
) {
  await prisma.user.upsert({
    where: { email: admin.email },
    update: {},
    create: { email: admin.email, passwordHash: await hash(admin.password, 12) },
  });

  for (const [index, project] of projects.entries()) {
    const saved = await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: toProject(project, index + 1),
      include: { caseStudy: true },
    });
    // Projects seeded before case studies existed get their draft. An existing one is never touched.
    const draft = caseStudyFor(project.slug);
    if (draft && !saved.caseStudy) {
      await prisma.caseStudy.create({ data: { projectId: saved.id, ...draft.create } });
    }
  }
}
