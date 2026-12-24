import { requireText } from "../errors";
import type { Locale } from "../value-objects/locale";
import { Translations } from "../value-objects/translations";

export type TechStackItemInput = {
  name: string;
  howItWasUsed: Partial<Record<Locale, string>>;
};

export class TechStackItem {
  private constructor(
    public readonly name: string,
    public readonly howItWasUsed: Translations<string>,
  ) {}

  static create(input: TechStackItemInput): TechStackItem {
    const name = requireText(input.name, "Tech stack name");
    return new TechStackItem(
      name,
      Translations.create(input.howItWasUsed, `"How it was used" of ${name}`, requireText),
    );
  }
}
