import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const read = (path: string) => readFileSync(path, "utf8");

describe("social links restored 2026-12-17", () => {
  const social = read("src/components/ui/social-links.tsx");
  const footer = read("src/components/layout/site-footer.tsx");
  const contact = read("src/components/sections/contact/index.tsx");

  it("uses only verified accounts: Instagram from settings, official Facebook Page", () => {
    expect(read("src/lib/social.ts")).toContain(
      "https://www.facebook.com/profile.php?id=61591493924708",
    );
    expect(social).toContain("contact.instagram_url");
    expect(social).not.toContain("threads");
    expect(social).not.toContain("linkedin");
    expect(social).not.toContain("tiktok");
  });

  it("renders labelled 44px icon links in footer brand column and contact page", () => {
    expect(footer).toContain('<SocialLinks contact={contact} lang={lang} location="footer" />');
    expect(contact).toContain('location="contact_page"');
    expect(social).toContain("size-11");
    expect(social).toContain("aria-label");
    expect(social).toContain('rel="noopener noreferrer"');
  });

  it("declares both profiles in Organization sameAs", () => {
    expect(read("src/routes/$lang.index.tsx")).toContain("FACEBOOK_PAGE_URL");
    expect(read("src/routes/$lang.about.tsx")).toContain("FACEBOOK_PAGE_URL");
  });
});
