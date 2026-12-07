import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Every text colour of the theme holds WCAG 2.2's 4.5:1 for text on white and on the page's own background, and the
// focus ring 3:1 against both (SC 1.4.3, 1.4.11; audit PST-003, SCR-010, OD-68).

const css = readFileSync(new URL("../../web/src/app/globals.css", import.meta.url), "utf8");
const token = (name: string) => /#[0-9a-f]{6}/i.exec(new RegExp(`--color-${name}:\\s*([^;]+);`).exec(css)?.[1] ?? "")?.[0] ?? "";
const lum = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const ratio = (a: string, b: string) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

describe("the theme's contrast", () => {
  const surfaces = ["#ffffff", token("bg")];
  it.each(["fg", "muted", "faint", "accent-text", "ok", "warn", "bad", "info", "mark"])("%s text holds 4.5:1 on white and on the page", (name) => {
    const c = token(name);
    expect(c).toMatch(/^#/);
    for (const s of surfaces) expect(ratio(c, s), `${name} ${c} on ${s}`).toBeGreaterThanOrEqual(4.5);
  });
  it("the focus ring holds 3:1 on white and on the page", () => {
    expect(css).toMatch(/:focus-visible \{\s*outline: 2px solid var\(--color-accent\)/);
    for (const s of surfaces) expect(ratio(token("accent"), s)).toBeGreaterThanOrEqual(3);
  });
});
