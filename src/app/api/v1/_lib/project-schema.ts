import { z } from "zod";
import { LOCALES } from "@/modules/portfolio/domain/value-objects/locale";
import { LINK_KINDS } from "@/modules/portfolio/domain/value-objects/project-link";

// Shape and size limits only. The business rules live in the domain (`Project.create`).
const short = z.string().max(500);
const markdown = z.string().max(20_000);
const perLocale = <T extends z.ZodType>(value: T) => z.partialRecord(z.enum(LOCALES), value);

export const createProjectBody = z.strictObject({
  slug: z.string().max(80).optional(),
  translations: perLocale(z.strictObject({ title: short, description: z.string().max(2_000) })),
  features: z.array(z.strictObject({ text: perLocale(short) })).max(10),
  techStack: z
    .array(
      z.strictObject({
        name: z.string().max(80),
        howItWasUsed: perLocale(z.string().max(1_000)),
      }),
    )
    .max(50)
    .optional(),
  links: z
    .array(z.strictObject({ kind: z.enum(LINK_KINDS), url: short }))
    .max(20)
    .optional(),
  images: z
    .array(z.strictObject({ url: short, publicId: short.nullish(), alt: perLocale(short) }))
    .max(50)
    .optional(),
  caseStudy: perLocale(
    z.strictObject({
      context: markdown,
      process: markdown,
      challenges: markdown,
      outcome: markdown.nullish(),
    }),
  ).nullish(),
  thumbUrl: short.nullish(),
  coverUrl: short.nullish(),
  videoUrl: short.nullish(),
  featured: z.boolean().optional(),
  published: z.boolean().optional(),
  order: z.number().int().optional(),
});

/** The slug is part of the URL and cannot be changed. */
export const updateProjectBody = createProjectBody.omit({ slug: true });

export const loginBody = z.strictObject({
  email: z.string().max(254),
  // Bounded so that a huge body cannot make bcrypt do needless work.
  password: z.string().min(1).max(200),
});
