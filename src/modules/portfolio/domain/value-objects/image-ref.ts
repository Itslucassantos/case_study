import { requireText } from "../errors";
import { parseHttpsUrl } from "./https-url";
import type { Locale } from "./locale";
import { Translations } from "./translations";

export type ImageInput = {
  url: string;
  publicId?: string | null;
  alt: Partial<Record<Locale, string>>;
};

export class ImageRef {
  private constructor(
    public readonly url: string,
    public readonly publicId: string | null,
    public readonly alt: Translations<string>,
  ) {}

  static create(input: ImageInput): ImageRef {
    parseHttpsUrl(input.url, "Image URL");
    return new ImageRef(
      input.url.trim(),
      input.publicId?.trim() || null,
      Translations.create(input.alt, "Image alt text", requireText),
    );
  }
}
