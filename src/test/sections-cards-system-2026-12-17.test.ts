import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync("src/styles.css", "utf8");
const hero = readFileSync("src/components/sections/hero/index.tsx", "utf8");
const welcome = readFileSync("src/components/ui/welcome-3d.tsx", "utf8");
const motion = readFileSync("src/lib/motion.ts", "utf8");

function tsxFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? tsxFiles(path) : path.endsWith(".tsx") ? [path] : [];
  });
}

describe("sections/cards system 2026-12-17", () => {
  it("defines one semantic section/card family", () => {
    for (const utility of [
      "section-rhythm",
      "section-rhythm-compact",
      "section-head",
      "card-surface",
      "card-surface-soft",
      "card-accent",
      "panel-surface",
      "panel-accent",
      "row-surface",
      "tile-surface",
      "grid-cards",
      "badge-solid",
      "tag-outline",
    ]) {
      expect(css).toContain(`@utility ${utility}`);
    }
    expect(css).toContain("--radius-card: 1.25rem");
    expect(css).toContain("--shadow-card:");
  });

  it("retires parallel/dead card and motion systems", () => {
    expect(css).not.toContain(".service-card");
    expect(css).not.toContain(".work-card-in");
    expect(css).not.toContain("@utility glass");
    expect(css).not.toContain(".home-page > section");
    expect(motion).not.toContain("export const entrance");
    const extras = readFileSync("src/components/ui/motion-extras.tsx", "utf8");
    expect(extras).not.toContain("export function Tilt");
  });

  it("keeps the hero card out of the refactor", () => {
    expect(hero).not.toContain("card-surface");
    expect(hero).not.toContain("section-rhythm");
    expect(welcome).toContain("you imagine, we creat");
    expect(css).toContain(".home-page > #top");
  });

  it("caps stagger and uses one carousel duration", () => {
    expect(motion).toContain("staggerCap: 0.18");
    expect(motion).toContain("carousel: 0.5");
    const publicTsx = tsxFiles("src")
      .filter((path) => !path.includes("/admin") && !path.includes("sections/hero"))
      .map((path) => readFileSync(path, "utf8"))
      .join("\n");
    expect(publicTsx).not.toContain("duration-700");
    expect(publicTsx).not.toMatch(/delay=\{(?:index \* 0\.0[4589]|0\.08)\}/);
  });
});
