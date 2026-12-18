import { describe, expect, it } from "vitest";
import { err, ok } from "./result";

describe("Result", () => {
  it("wraps a value and an error", () => {
    expect(ok(1)).toEqual({ ok: true, value: 1 });
    const e = new Error("x");
    expect(err(e)).toEqual({ ok: false, error: e });
  });
});
