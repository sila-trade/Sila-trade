import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

// PS-02 (reopens CR3-008 in part): Sila's admin previewing a customs or agency desk sees every act drawn live ("Mark
// reviewed before arrival", the value card's acts, questions); pressing one is refused, now in words (that half of the
// fix holds, 96e09565). The finding's other half, acts not drawn (or drawn disabled, saying why) while previewing, was
// not built: no desk screen reads the preview (web/src/lib/live/preview.ts usePreview) but the shell.
// Fails on fbaa3707: the customs pack page, the customs desk components and the agency file page never read it.
// Belongs in: a live step in web/tests/e2e-live/crawl.cjs (the admin's preview: no enabled act in main), once fixed.

const web = path.resolve(import.meta.dirname, "../../../../web/src");
const read = (f: string) => fs.readFileSync(path.join(web, f), "utf8");

describe("PS-02 a previewed desk", () => {
  it("draws its acts disabled: the desk screens read the preview", () => {
    for (const f of ["app/customs/pack/page.tsx", "app/agency/file/page.tsx"]) {
      const src = read(f);
      const usesPreview = /usePreview\(\)|<fieldset[^>]*disabled=\{[^}]*(preview|viewing)/.test(src);
      // (or the page's frame, its layout, wraps it)
      const layout = fs.existsSync(path.join(web, path.dirname(f), "layout.tsx")) ? read(path.join(path.dirname(f), "layout.tsx")) : "";
      expect(usesPreview || /usePreview\(\)/.test(layout), f).toBe(true);
    }
  });
});
