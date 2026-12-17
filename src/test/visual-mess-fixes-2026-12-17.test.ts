import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const about = readFileSync("src/components/sections/about/index.tsx", "utf8");
const detectiveRole = readFileSync("src/components/ui/detective-role.tsx", "utf8");
const services = readFileSync("src/components/sections/service-index.tsx", "utf8");
const workGrid = readFileSync("src/components/sections/work/case-grid.tsx", "utf8");
const workCases = readFileSync("src/components/sections/work/case-studies.tsx", "utf8");

describe("remaining visual mess fixes 2026-12-17", () => {
  it("keeps the About detective tag below the character feet", () => {
    expect(about).toContain('tag={t.detectiveTag}\n                tagPlacement="caption"');
    expect(about).not.toContain('tag={t.detectiveTag}\n                tagPlacement="overlay"');
  });

  it("centres the Insights role avatar inside a medallion", () => {
    expect(detectiveRole).toContain("min-h-12");
    expect(detectiveRole).toContain(
      "grid size-10 shrink-0 place-items-center overflow-hidden rounded-full",
    );
    expect(detectiveRole).toContain('className="h-9 w-8 object-contain object-bottom"');
  });

  it("bounds the Services group character in a card-system panel", () => {
    expect(services).toContain("mt-8 space-y-12");
    expect(services).toContain("sm:rounded-[var(--radius-panel-lg)]");
    expect(services).toContain(
      'className="order-1 hidden h-32 w-24 shrink-0 object-contain sm:block"',
    );
  });

  it("aligns Work card copy to one logical start edge", () => {
    expect(workGrid).toContain("flex flex-1 flex-col p-4 text-start sm:p-5");
    expect(workGrid).toContain(
      'className="type-card-title mt-2 text-start text-foreground [unicode-bidi:isolate]"',
    );
    expect(workGrid).not.toContain("[unicode-bidi:plaintext]");
    expect(workCases).toContain(
      'className="mt-2 type-card-title text-start [unicode-bidi:isolate]"',
    );
  });
});
