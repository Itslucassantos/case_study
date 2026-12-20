import { invalid } from "../errors";
import { DEFAULT_LOCALE, LOCALES, type Locale } from "./locale";

/** One value per locale. At least one locale is always present. */
export class Translations<T> {
  private constructor(private readonly values: Readonly<Partial<Record<Locale, T>>>) {}

  static create<T>(
    input: Partial<Record<Locale, T>>,
    field: string,
    normalize: (value: T, path: string) => T,
  ): Translations<T> {
    const values: Partial<Record<Locale, T>> = {};
    for (const locale of LOCALES) {
      const value = input[locale];
      if (value !== undefined) values[locale] = normalize(value, `${field} (${locale})`);
    }
    if (Object.keys(values).length === 0) throw invalid(`${field} needs at least one translation`);
    return new Translations(Object.freeze(values));
  }

  has(locale: Locale): boolean {
    return this.values[locale] !== undefined;
  }

  /** The requested locale, falling back to English, then to whatever exists. */
  resolve(locale: Locale): T {
    const fallback = [locale, DEFAULT_LOCALE, ...LOCALES].find((l) => this.has(l));
    // `create` guarantees at least one locale.
    return this.values[fallback!]!;
  }

  toRecord(): Partial<Record<Locale, T>> {
    return { ...this.values };
  }
}
