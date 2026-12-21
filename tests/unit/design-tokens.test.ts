import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const css = readFileSync(new URL("../../src/app/globals.css", import.meta.url), "utf8");

function token(selector: string, name: string): string {
  const block = css.split(`${selector} {`)[1]?.split("}")[0] ?? "";
  const value = new RegExp(`--${name}: (#[0-9a-f]{6});`).exec(block)?.[1];
  if (!value) throw new Error(`Missing hex token --${name} in ${selector}`);
  return value;
}

function luminance(hex: string): number {
  const [r = 0, g = 0, b = 0] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [light = 0, dark = 0] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
}

describe.each([":root", ".dark"])("design tokens in %s", (theme) => {
  it.each([
    ["fg", 4.5],
    ["muted", 4.5],
    ["subtle", 3],
  ])("--%s is readable on --bg", (name, minimum) => {
    expect(contrast(token(theme, name), token(theme, "bg"))).toBeGreaterThanOrEqual(minimum);
  });
});
