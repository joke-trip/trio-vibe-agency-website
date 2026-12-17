import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BrandCharacter } from "@/components/ui/brand-character";
import { DetectiveRoleCard } from "@/components/ui/detective-role";
import { detectiveRoleById } from "@/lib/detective-system";

const src = "https://media.triovibe.agency/site/v2/brand/detective-inspecting.webp";

describe("brand character tags", () => {
  it("captions by default with a width independent of the character", () => {
    render(<BrandCharacter src={src} tag="Evidence, connected" className="w-20" />);

    const tag = screen.getByText("Evidence, connected");
    expect(tag).toHaveAttribute("data-tag-placement", "caption");
    expect(tag.className).toContain("relative");
    expect(tag.className).toContain("w-max");
    expect(tag.className).toContain("max-w-[min(12rem,calc(100vw-2rem))]");
    expect(tag.className).toContain("sm:max-w-[min(12rem,calc(100vw-2rem))]");
    expect(tag.className).toContain("[overflow-wrap:normal]");
    expect(tag.className).toContain("[word-break:normal]");
    expect(tag.className).not.toContain("break-words");
    expect(tag.className).not.toContain("max-w-[calc(100%-2rem)]");
  });

  it("overlays only when explicitly requested and anchors inward", () => {
    render(
      <BrandCharacter
        src={src}
        tag="Strategy moves first"
        tagPlacement="overlay"
        tagAlign="end"
        className="w-36"
      />,
    );

    const tag = screen.getByText("Strategy moves first");
    expect(tag).toHaveAttribute("data-tag-placement", "overlay");
    expect(tag.className).toContain("absolute");
    expect(tag.className).toContain("end-4");
    expect(tag.className).not.toContain("break-words");
  });

  it("keeps detective role tags in flow without breaking words", () => {
    render(<DetectiveRoleCard role={detectiveRoleById("experience-designer")} lang="en" compact />);

    const tag = screen.getByText("Every screen leads somewhere");
    expect(tag).toHaveAttribute("data-tag-placement", "inline");
    expect(tag.className).toContain("max-w-full");
    expect(tag.className).toContain("[overflow-wrap:normal]");
    expect(tag.className).toContain("[word-break:normal]");
  });
});
