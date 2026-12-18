import { DomainError } from "@/shared/kernel/domain-error";

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** URL-safe identifier of a project, e.g. "product-hunt-clone". Immutable. */
export class Slug {
  private constructor(public readonly value: string) {}

  static create(value: string): Slug {
    const v = value.trim();
    if (v.length < 2 || v.length > 80 || !SLUG.test(v)) {
      throw new DomainError("VALIDATION", `Invalid slug: "${value}"`);
    }
    return new Slug(v);
  }

  /** Builds a slug from a title: "Wiki for Fans!" -> "wiki-for-fans". */
  static fromTitle(title: string): Slug {
    const base = title
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");
    return Slug.create(base);
  }

  equals(other: Slug): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
