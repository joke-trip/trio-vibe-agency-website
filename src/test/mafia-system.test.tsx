import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { MafiaIcon, MafiaSeal, type MafiaIconName } from "@/components/ui/mafia-icons";
import { MafiaChapter } from "@/components/ui/section-shell";

const NAMES: MafiaIconName[] = [
  "fedora", "overcoat", "cigar", "wax-seal", "family-table", "ledger",
  "skeleton-key", "chess-queen", "agreement", "signet-ring", "pocket-watch", "toast",
];

describe("mafia icon system", () => {
  it("renders all twelve custom SVG icons in one drawing language", () => {
    for (const name of NAMES) {
      const html = renderToStaticMarkup(<MafiaIcon name={name} />);
      expect(html).toContain('viewBox="0 0 24 24"');
      expect(html).toContain('stroke="currentColor"');
      expect(html).toContain('aria-hidden="true"');
    }
  });

  it("frames icons in the wax-seal chip and chapter divider", () => {
    expect(renderToStaticMarkup(<MafiaSeal name="fedora" />)).toContain("mafia-seal");
    const chapter = renderToStaticMarkup(<MafiaChapter icon="ledger" label="Act I" />);
    expect(chapter).toContain("mafia-chapter");
    expect(chapter).toContain("Act I");
  });

  it("keeps the header untouched by the mafia system", () => {
    const header = readFileSync("src/components/layout/site-header.tsx", "utf8");
    expect(header).not.toContain("mafia-icons");
    expect(header).not.toContain("mafia-card");
  });
});
