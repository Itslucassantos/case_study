import { describe, expect, it } from "vitest";
import { Project } from "@/modules/portfolio/domain/entities/project";
import { parseLocale } from "@/modules/portfolio/domain/value-objects/locale";
import { DomainError } from "@/shared/kernel/domain-error";
import { projectInput } from "./project-input";

const ptOnly = { pt: { title: "Só português", description: "Rascunho" } };

describe("Project", () => {
  it("is a draft by default and can be published and unpublished", () => {
    const draft = Project.create(projectInput());
    expect(draft.published).toBe(false);
    expect(draft.publish().published).toBe(true);
    expect(draft.publish().unpublish().published).toBe(false);
    expect(draft.published).toBe(false);
  });

  it.each([0, 2, 4])("rejects %i features", (count) => {
    const features = Array.from({ length: count }, () => ({ text: { en: "x" } }));
    expect(() => Project.create(projectInput({ features }))).toThrow("exactly 3 features");
  });

  it("rejects missing translations, blank text and a negative order", () => {
    expect(() => Project.create(projectInput({ translations: {} }))).toThrow(DomainError);
    expect(() =>
      Project.create(projectInput({ translations: { en: { title: " ", description: "d" } } })),
    ).toThrow("title is required");
    expect(() => Project.create(projectInput({ order: -1 }))).toThrow(DomainError);
  });

  it("allows a draft without English or a repository, but does not publish it", () => {
    expect(() => Project.create(projectInput({ translations: ptOnly })).publish()).toThrow(
      "English",
    );
    const links = [{ kind: "LIVE" as const, url: "https://demo.example.com" }];
    expect(() => Project.create(projectInput({ links })).publish()).toThrow("repository link");
    expect(() => Project.create(projectInput({ links: [], published: true }))).toThrow(DomainError);
  });

  it("requires English in child content before publishing", () => {
    const caseStudy = { pt: { context: "c", process: "p", challenges: "d" } };
    expect(() => Project.create(projectInput({ caseStudy })).publish()).toThrow("English");
  });

  it("rejects non-https image URLs", () => {
    expect(() => Project.create(projectInput({ thumbUrl: "http://x.com/a.png" }))).toThrow(
      DomainError,
    );
    expect(() =>
      Project.create(projectInput({ images: [{ url: "nope", alt: { en: "a" } }] })),
    ).toThrow(DomainError);
  });

  it("parses locales", () => {
    expect(parseLocale("pt")).toBe("pt");
    expect(() => parseLocale("fr")).toThrow(DomainError);
  });
});
