import { describe, expect, it } from "vitest";
import { DomainError } from "@/shared/kernel/domain-error";
import { Slug } from "./slug";

describe("Slug", () => {
  it("accepts a valid slug", () => {
    expect(Slug.create("product-hunt-clone").value).toBe("product-hunt-clone");
  });

  it.each(["", "a", "Has Upper", "with_underscore", "-leading", "trailing-", "double--dash"])(
    "rejects %j",
    (value) => {
      expect(() => Slug.create(value)).toThrow(DomainError);
    },
  );

  it("builds a slug from a title, removing accents and symbols", () => {
    expect(Slug.fromTitle("Wiki for Fans!").value).toBe("wiki-for-fans");
    expect(Slug.fromTitle("  Currículo  Digital ").value).toBe("curriculo-digital");
  });

  it("compares by value", () => {
    expect(Slug.create("abc").equals(Slug.create("abc"))).toBe(true);
    expect(Slug.create("abc").equals(Slug.create("abd"))).toBe(false);
  });
});
