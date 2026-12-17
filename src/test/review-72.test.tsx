import { readFileSync } from "node:fs";
import { join } from "node:path";
import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { ogArticleBodies } from "@/lib/og-article-bodies.server";
import { configuredSiteUrl, isIndexableSiteUrl } from "@/lib/site-url";
import { readAnalyticsConsent, writeAnalyticsConsent } from "@/lib/analytics";
import { PricingSection, type Plan } from "@/components/pricing/pricing-section";

const read = (path: string) => readFileSync(join(process.cwd(), path), "utf-8");

describe("review 7.2 article contradictions", () => {
  it("no transferred article contradicts the approved record", () => {
    const all = Object.values(ogArticleBodies)
      .map((b) => b.en + "\n" + b.ar)
      .join("\n");
    for (const banned of [
      "since 2013",
      "من 2013",
      "230",
      "72 brands",
      "72 علامة",
      "72 براند",
      "nine markets",
      "9 markets",
      "تسع أسواق",
      "9 أسواق",
      "Cairo and Dubai",
      "القاهرة ودبي",
      "offices in Cairo",
      "مكتبينا",
      "first call is free",
      "free first call",
      "المكالمة الأولى مجانية",
      "احجز مكالمة أولى مجانية",
      "Booth design",
      "أجنحة المعارض",
      "Trio Vibe%2F",
      "Mohamed Samy",
      "Mohamed Habib",
      "Kamal Moussa",
      "محمد سامي",
      "محمد حبيب",
      "كمال موسى",
      "علي فتحي",
    ]) {
      expect(all, banned).not.toContain(banned);
    }
    // Legitimate 2013 book/report references survive.
    expect(all).toContain("(2013)");
    // The approved diagnostic definition is what articles now promise.
    expect(all).toContain("within one business day");
    expect(all).toContain("يوم عمل واحد");
    expect(all).not.toMatch(/first call with Trio Vibe|your first call with us/i);
    expect(all).not.toContain("مكالمة مجانية");
  });
});

describe("review 7.2 contact security", () => {
  it("inserts only through the service role and fails closed on half-configured Turnstile", () => {
    const fn = read("src/lib/contact.functions.ts");
    expect(fn).toContain("supabaseAdmin");
    expect(fn).not.toContain("createClient");
    expect(fn).toContain("turnstile_misconfigured");
    expect(fn).toContain("event_id");
    const sql = read("db/contact-security-and-lead-source.sql");
    expect(sql).toMatch(/revoke insert on public\.contact_submissions from anon, authenticated/i);
    expect(sql).toMatch(/drop policy if exists "Public can submit a validated brief"/i);
    expect(sql).toContain("event_id");
  });
});

describe("review 7.2 pre-domain SEO guard", () => {
  it("only a real https domain is indexable", () => {
    expect(isIndexableSiteUrl("https://triovibe.example.com")).toBe(true);
    expect(isIndexableSiteUrl("https://trio-vibe-growth-studio.lovable.app")).toBe(false);
    expect(isIndexableSiteUrl("http://triovibe.example.com")).toBe(false);
    expect(isIndexableSiteUrl("")).toBe(false);
    expect(configuredSiteUrl(" https://triovibe.example.com/ ")).toBe(
      "https://triovibe.example.com",
    );
    expect(configuredSiteUrl("not a url")).toBe("");
  });
});

describe("review 7.2 analytics consent stays dormant", () => {
  it("stores and reads consent without loading anything", () => {
    window.localStorage.removeItem("tv_analytics_consent");
    expect(readAnalyticsConsent()).toBe("unknown");
    writeAnalyticsConsent("denied");
    expect(readAnalyticsConsent()).toBe("denied");
    writeAnalyticsConsent("granted");
    expect(readAnalyticsConsent()).toBe("granted");
    const component = read("src/components/layout/analytics.tsx");
    expect(component).toContain('consent !== "granted"');
  });
});

describe("review 7.2 pricing teaser", () => {
  const plans: Plan[] = [
    {
      slug: "launch",
      name_en: "Launch",
      name_ar: "الانطلاق",
      features_en: ["Logo"],
      features_ar: ["شعار"],
    },
    {
      slug: "growth",
      name_en: "Growth",
      name_ar: "النمو",
      features_en: ["Content"],
      features_ar: ["محتوى"],
      most_chosen: true,
    },
    {
      slug: "partner",
      name_en: "Partner",
      name_ar: "الشريك",
      features_en: ["Strategy"],
      features_ar: ["استراتيجية"],
    },
  ];
  it("shows duration, exclusions and why ranges overlap on the home teaser", () => {
    render(<PricingSection teaser lang="en" plans={plans} />);
    expect(screen.getAllByText(/Duration:/).length).toBe(3);
    expect(screen.getAllByText(/Not included:/).length).toBe(3);
    expect(screen.getByText(/ranges overlap because the scope differs/)).toBeInTheDocument();
    expect(screen.getByText("06 — Pricing")).toBeInTheDocument();
  });
});
