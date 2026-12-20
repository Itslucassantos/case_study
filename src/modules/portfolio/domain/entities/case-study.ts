import { requireText } from "../errors";
import type { Locale } from "../value-objects/locale";
import { Translations } from "../value-objects/translations";

/** Markdown sections of a case study. */
export type CaseStudyContent = {
  context: string;
  process: string;
  challenges: string;
  outcome: string | null;
};

export type CaseStudyInput = Partial<
  Record<Locale, Omit<CaseStudyContent, "outcome"> & { outcome?: string | null }>
>;

export class CaseStudy {
  private constructor(public readonly content: Translations<CaseStudyContent>) {}

  static create(input: CaseStudyInput): CaseStudy {
    return new CaseStudy(
      Translations.create(
        input as Partial<Record<Locale, CaseStudyContent>>,
        "Case study",
        (c, path) => ({
          context: requireText(c.context, `${path} context`),
          process: requireText(c.process, `${path} process`),
          challenges: requireText(c.challenges, `${path} challenges`),
          outcome: c.outcome?.trim() || null,
        }),
      ),
    );
  }
}
