import { requireText } from "../errors";
import type { Locale } from "../value-objects/locale";
import { Translations } from "../value-objects/translations";

export type FeatureInput = { text: Partial<Record<Locale, string>> };

export class Feature {
  private constructor(public readonly text: Translations<string>) {}

  static create(input: FeatureInput): Feature {
    return new Feature(Translations.create(input.text, "Feature", requireText));
  }
}
