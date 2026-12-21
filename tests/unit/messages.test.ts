import { describe, expect, it } from "vitest";
import en from "../../messages/en.json";
import pt from "../../messages/pt.json";

function keys(node: object, prefix = ""): string[] {
  return Object.entries(node).flatMap(([key, value]) =>
    typeof value === "string" ? [prefix + key] : keys(value, `${prefix}${key}.`),
  );
}

describe("message files", () => {
  it("have the same keys in English and Portuguese", () => {
    expect(keys(pt).sort()).toEqual(keys(en).sort());
  });
});
