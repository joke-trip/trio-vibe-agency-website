import { describe, expect, it } from "vitest";
import { darkMediaMigrationFetch } from "@/lib/dark-media-migration.server";

function envWith(objects: Record<string, string>) {
  return {
    MEDIA_BUCKET: {
      get: async (key: string) =>
        key in objects
          ? {
              body: new Response(objects[key]).body,
              size: objects[key].length,
              httpMetadata: { contentType: "text/html; charset=utf-8" },
            }
          : null,
      put: async () => undefined,
    },
  };
}

describe("dark media exact migration preview", () => {
  it("serves migrated Arabic page and rewrites origin to preview", async () => {
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html":
        '<a href="https://dark-media-agency.net/ar/services/">x</a>',
    });
    const res = await darkMediaMigrationFetch(
      new Request("https://preview.example/ar/"),
      env,
    );
    expect(res?.status).toBe(200);
    expect(await res?.text()).toContain("https://preview.example/ar/services/");
  });

  it("redirects /en to original English root", async () => {
    const res = await darkMediaMigrationFetch(
      new Request("https://preview.example/en"),
      envWith({}),
    );
    expect(res?.status).toBe(301);
    expect(res?.headers.get("location")).toBe("/");
  });

  it("swaps Dark Media logo lockup for Trio Vibe keeping brand hooks", async () => {
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html":
        '<html><head></head><body><a class="brand"><svg class="brand__mark"><use href="/assets/img/logo.svg?v=toj8a2#m"/></svg><span class="brand__name">DARK MEDIA</span><span class="brand__sub">للإبداع الرقمي</span></a><span class="ftr__sig" lang="en" dir="ltr">Built in the dark. Designed to stand out.</span></body></html>',
    });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = await res?.text();
    expect(html).toContain("TRIO VIBE");
    expect(html).toContain("you imagine we creat");
    expect(html).not.toContain("Built in the dark. Designed to stand out.</span>");
    expect(html).toContain("brand__mark");
    expect(html).toContain("data-trio-original-logo");
    expect(html).not.toContain("DARK MEDIA");
    // Unique Trio path + explicit use geometry (Safari ignores CSS geometry).
    expect(html).toContain("/assets/img/trio-vibe-logo-v2-20261222.svg#m");
    expect(html).toContain('width="3328" height="688"');
    expect(html).not.toContain("/assets/img/logo.svg");
    const old = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/img/logo.svg?v=toj8a2"),
      envWith({}),
    );
    expect(old?.status).toBe(410);
    const logo = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/img/trio-vibe-logo-v2-20261222.svg"),
      envWith({}),
    );
    const logoText = await logo?.text();
    // Logo v2: tagline removed, trio original orange, vibe white.
    expect(logoText).toContain('viewBox="573 2008 3328 688"');
    expect(logoText).toContain("#f17f21");
    expect(logoText).toContain("#d96a35");
    expect(logoText).toContain("#ffffff");
    expect(logoText).not.toContain("Georgia");
  });

  it("swaps Dark Media identity for Trio Vibe everywhere", async () => {
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html":
        '<html><head><title>دارك ميديا | Dark Media</title><link rel="canonical" href="https://dark-media-agency.net/ar/"><meta property="og:url" content="https://dark-media-agency.net/ar/"><meta name="twitter:site" content="@Dark_Media_SMMA"></head><body><a href="https://dark-media-agency.net/ar/services/">خدمات دارك ميديا</a><a href="mailto:contact@dark-media-agency.net">contact@dark-media-agency.net</a><a href="https://www.facebook.com/DarkMediaSMMA/">fb</a><a href="https://www.instagram.com/dark_media_smma/">ig</a><a href="https://x.com/Dark_Media_SMMA">x</a><a href="https://www.tiktok.com/@dark_media_agency">tt</a><a href="https://www.linkedin.com/in/mohamed297/" aria-label="Linkedin">in</a><a href="https://github.com/shadymohamed297" aria-label="Github">gh</a><script type="application/ld+json">{"sameAs":["https://www.linkedin.com/in/mohamed297/"]}</script><p>deployed from GitHub</p><a href="tel:+201004465716">+20 100 446 5716</a><a href="https://wa.me/201004465716">wa</a><img alt="Dark Media hostinger-partner-dark-media.webp"></body></html>',
    });
    const res = await darkMediaMigrationFetch(
      new Request("https://dark-media-exact-migration-preview.example/ar/"),
      env,
    );
    const html = (await res?.text()) ?? "";
    expect(html).toContain("تريو فايب | Trio Vibe");
    expect(html).toContain('rel="canonical" href="https://triovibe.agency/ar/"');
    expect(html).toContain('property="og:url" content="https://triovibe.agency/ar/"');
    // Internal navigation stays on preview.
    expect(html).toContain("https://dark-media-exact-migration-preview.example/ar/services/");
    expect(html).toContain("triiovibe@gmail.com");
    expect(html).toContain("https://www.facebook.com/profile.php?id=61591493924708");
    expect(html).toContain("https://www.instagram.com/triio_vibe/");
    expect(html).toContain("hostinger-partner-trio-vibe.webp");
    expect(html).toContain("tel:+201094262726");
    expect(html).toContain("wa.me/201094262726");
    expect(html).toContain("+20 109 426 2726");
    expect(html).not.toContain("1004465716");
    expect(html).not.toMatch(/linkedin|github/i);
    expect(html).toContain("deployed from a code repository");
    for (const variant of ["Dark Media", "دارك ميديا", "DarkMedia", "dark_media", "dark-media-agency.net", "x.com/", "tiktok.com"]) {
      expect(html).not.toContain(variant);
    }
  });

  it("fixes split-tag visible email and removes partnership email block", async () => {
    const env = envWith({
      "dark-media-exact/v4/pages/ar/contact/index.html":
        '<html><body><ul><li><a href="mailto:contact@dark-media-agency.net"><span><strong><span class="email" dir="ltr"><span>contact@</span><wbr><span><span class="nw">dark-media-agency.net</span></span></span></strong><small>الاستفسارات العامة وعروض الأسعار</small></span></a></li> <li><a href="mailto:Mohamed-Abdallah@dark-media-agency.net"><svg class="ic"></svg><span><strong><span class="email" dir="ltr"><span><span class="nw">Mohamed-Abdallah@</span></span><wbr><span><span class="nw">dark-media-agency.net</span></span></span></strong><small>الشراكات والمشاريع الكبيرة</small></span></a></li></ul></body></html>',
    });
    const res = await darkMediaMigrationFetch(
      new Request("https://preview.example/ar/contact/"),
      env,
    );
    const html = (await res?.text()) ?? "";
    expect(html).toContain('href="mailto:triiovibe@gmail.com"');
    expect(html).toContain(
      '<span class="email" dir="ltr">triiovibe@gmail.com</span>',
    );
    expect(html).toContain("الاستفسارات العامة وعروض الأسعار");
    expect(html).not.toContain("contact@triovibe.agency");
    expect(html).not.toContain("Mohamed-Abdallah");
    expect(html).not.toContain("الشراكات والمشاريع الكبيرة");
  });

  it("recolors green accents to Trio orange keeping animation", async () => {
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html":
        '<html><head><style>:root{--sig:#28e98c;--sgl:40,233,140;--gl:226,232,228}.dot{background:var(--sig);animation:pulse 1s}.spark{fill:#7ff0bd;stroke:rgba(150,245,200,.85)}.grad{background:linear-gradient(135deg,#9dffcf,#0fa863)}.bar{background:#0a7a48;color:#0a5c37}.mac{background:#28c840}</style><script src="/assets/js/fx.js?v=tph59t"></script></head><body><span class="dot"></span></body></html>',
    });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("--sig:#f17f21");
    expect(html).toContain("--sgl:241,127,33");
    expect(html).toContain("#ffb877");
    expect(html).toContain("rgba(255,180,120,.85)");
    expect(html).toContain("linear-gradient(135deg,#ffd2a8,#d96a35)");
    expect(html).toContain("background:#d96a35;color:#b34d1f");
    expect(html).toContain("animation:pulse 1s");
    expect(html).toContain("/assets/js/fx.js?v=trio-mafia-v4-20261224");
    // macOS traffic-light dot in browser-chrome mock stays intentional.
    expect(html).toContain("#28c840");
    expect(html).not.toMatch(/#28e98c|#0fa863|#9dffcf|40,233,140/i);
  });

  it("removes all branch/office presence", async () => {
    const env = envWith({
      "dark-media-exact/v4/pages/index.html":
        '<html><head><meta name="description" content="Talk to us. Three branches in Cairo."><style>.branch-grid{display:grid}.branch{color:red}h3,.branch__t{font-weight:800}.ftr__branches a{display:flex}</style><script type="application/ld+json">{"address":{"@type":"PostalAddress","streetAddress":"Abbas El-Akkad Street"},"location":[{"@id":"https://preview.example/branches/nasr-city/#branch"}],"subOrganization":[{"@id":"https://preview.example/branches/nasr-city/#branch"}],"sameAs":["https://www.google.com/maps?cid=123","https://www.instagram.com/triio_vibe/"]}</script></head><body><dl><div class="stat" data-reveal style="--d:2"><dt>branches across Cairo</dt><dd>3</dd></div></dl><details><summary><span>Where are your offices?</span></summary><div><p>We have three branches in Cairo: Abbas El-Akkad Street in Nasr City, 29 El-Zeiny Street in Hadayek El-Kobba, and Emarat Qureish in Nasr City. Each branch page shows its address, map and opening hours. Customer service answers the phone.</p></div></details><section class="sec"><div class="wrap"><div class="sh " data-reveal><h2 class="sh__t">Three branches in Cairo.</h2></div><div class="branch-grid"><article class="branch"><a href="/branches/nasr-city/">Nasr City</a></article></div></div></section><select><option value="video_call">Video call</option><option value="office">Visit a branch</option></select><p>Office hours</p><footer><div class="ftr__col ftr__col--wide"><h2 class="ftr__h">Branches</h2><ul class="ftr__branches"><li><a href="/branches/nasr-city/">Nasr City</a></li></ul></div></footer></body></html>',
      "dark-media-exact/v4/files/sitemap.xml":
        '<urlset><url><loc>https://triovibe.agency/</loc></url><url><loc>https://triovibe.agency/branches/nasr-city/</loc></url></urlset>',
    });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("How do we meet?");
    expect(html).toContain("We work fully online");
    expect(html).toContain("Working hours");
    expect(html).toContain("https://www.instagram.com/triio_vibe/");
    expect(html).not.toMatch(/branch|office|Nasr City|Abbas|google\.com\/maps|PostalAddress/i);
    const branch = await darkMediaMigrationFetch(
      new Request("https://preview.example/ar/branches/nasr-city/"),
      env,
    );
    expect(branch?.status).toBe(410);
    const sm = await darkMediaMigrationFetch(
      new Request("https://preview.example/sitemap.xml"),
      env,
    );
    expect(await sm?.text()).not.toContain("/branches/");
  });

  it("serves Trio Ramadan guide at original path via same download form", async () => {
    const post = await darkMediaMigrationFetch(
      new Request("https://preview.example/api/download.php", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          asset: "ramadan-2027",
          full_name: "Test",
          phone: "01094262726",
          website: "",
        }),
      }),
      envWith({}),
    );
    expect(post?.status).toBe(200);
    const json = (await post?.json()) as { success: boolean; file: string };
    expect(json.success).toBe(true);
    expect(json.file).toContain("/assets/files/ramadan-marketing-playbook-2027.pdf");
    const pdf = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/files/ramadan-marketing-playbook-2027.pdf"),
      envWith({}),
    );
    expect(pdf?.status).toBe(200);
    expect(pdf?.headers.get("content-type")).toContain("application/pdf");
    const bytes = new Uint8Array(await pdf!.arrayBuffer());
    expect(new TextDecoder().decode(bytes.slice(0, 5))).toBe("%PDF-");
    expect(bytes.length).toBeGreaterThan(600_000);
    const bad = await darkMediaMigrationFetch(
      new Request("https://preview.example/api/download.php", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ asset: "ramadan-2027", full_name: "", phone: "" }),
      }),
      envWith({}),
    );
    expect(bad?.status).toBe(422);
  });


  it("serves new Trio Ramadan cover and blocks old Dark cover", async () => {
    const cover = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/img/blog/trio-ramadan-operation-2027-cover-20261222.webp"),
      envWith({}),
    );
    expect(cover?.status).toBe(200);
    expect(cover?.headers.get("content-type")).toContain("image/webp");
    const old = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/img/blog/ramadan-marketing-playbook-2027-cover.webp"),
      envWith({}),
    );
    expect(old?.status).toBe(410);
  });

  it("preserves authored drawings without legacy injected scenes", async () => {
    const page =
      '<html lang="ar"><head><link rel="stylesheet" href="/assets/css/site.css?v=old"></head><body><section class="phero"><p class="phero__l">lead</p><div class="orion hsky bhole cigar" data-cigar><canvas class="bhole__c cigar__c"></canvas><svg class="bhole__fb cigar__fb"><ellipse/></svg><p class="orion__cap">Il Sigaro del Padrino — سيجار الكابو</p></div><p>قبعة الكابو La Fedora</p><p>شبكة العائلة La Famiglia</p><script src="/assets/js/fx.js?v=old"></script></body></html>';
    const env = envWith({
      "dark-media-exact/v4/pages/ar/about/index.html": page,
      "dark-media-exact/v4/pages/about/index.html": page,
      "dark-media-exact/v4/pages/ar/services/index.html": page,
      "dark-media-exact/v4/files/assets/js/fx.js":
        "function nebula() { return 'night-city'; } (function bhole() {})();",
      "dark-media-exact/v4/files/assets/css/site.css": ".orion__cap{color:transparent;-webkit-text-stroke:2px #ffffff}.solid{color:#ffffff}.bhole__c{display:block}",
    });
    for (const path of ["/ar/about/", "/about/", "/ar/services/"]) {
      const res = await darkMediaMigrationFetch(new Request(`https://preview.example${path}`), env);
      expect(res?.status).toBe(200);
      const html = (await res?.text()) ?? "";
      // v2 identity drawings preserved as authored.
      expect(html).toContain("سيجار الكابو");
      expect(html).toContain("قبعة الكابو");
      expect(html).toContain("شبكة العائلة");
      expect(html).toContain('class="bhole__c cigar__c"');
      // Cigar canvas edges dissolve via elliptical mask (no square).
      expect(html).toContain(".cigar__c{-webkit-mask-image:radial-gradient(ellipse closest-side,#000 60%,transparent 98%);mask-image:radial-gradient(ellipse closest-side,#000 60%,transparent 98%)}");
      expect(html).toContain("/assets/js/fx.js?v=trio-mafia-v4-20261224");
      // Old injected drawings gone.
      expect(html).not.toContain("data-trio-bg-spiral");
      expect(html).not.toContain("data-trio-mafia-animation");
      expect(html).not.toContain("data-trio-about-clean");
      expect(html).not.toContain("mafia-scene");
      expect(html).not.toContain("ms-seal");
      expect(html).not.toContain("mafia-warmap");
      expect(html).not.toContain("spiralPath");
      expect(html).not.toContain("trio-bg-spiral");
      // Audit fixes (non-drawing) preserved.
      expect(html).toContain("data-trio-audit-fixes");
    }
    const fx = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/js/fx.js?v=trio-mafia-v4-20261224"), env);
    const js = (await fx?.text()) ?? "";
    expect(js).toContain("night-city");
    expect(js).toContain("function bhole()");
    const css = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/css/site.css?v=old"), env);
    const cssText = (await css?.text()) ?? "";
    expect(cssText).toContain(".orion__cap");
    expect(cssText).toContain("-webkit-text-stroke:2px #f17f21");
    expect(cssText).toContain(".solid{color:#ffffff}");
  });

  it("keeps localized covers, service links and animation hooks intact", async () => {
    const page = '<html lang="ar"><head><style data-mafia-identity="v4">.crew-cover{color:#fff6ec}</style></head><body><svg class="pa crew-cover" data-entrance data-crew-cover="website-cost-egypt" role="img" aria-label="دفتر الحسابات — تكلفة الموقع"><title>تكلفة الموقع</title><path class="crew-stroke" pathLength="1"/></svg><svg class="crew-operation" data-entrance><g class="eco__node" data-n="wa"><text>واتساب</text></g></svg><svg class="crew-family"><a class="fam__s" data-svc="seo" href="/ar/services/seo/"><text>البحث</text></a></svg><script src="/assets/js/fx.js?v=old"></script></body></html>';
    const env = envWith({ "dark-media-exact/v4/pages/ar/blog/website-cost-egypt/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/website-cost-egypt/"), env);
    expect(res?.status).toBe(200);
    const html = await res?.text();
    expect(html).toContain('data-mafia-identity="v4"');
    expect(html).toContain('data-crew-cover="website-cost-egypt"');
    expect(html).toContain('aria-label="دفتر الحسابات — تكلفة الموقع"');
    expect(html).toContain('class="crew-stroke" pathLength="1"');
    expect(html).toContain('class="eco__node" data-n="wa"');
    expect(html).toContain('href="/ar/services/seo/"');
    expect(html).toContain('/assets/js/fx.js?v=trio-mafia-v4-20261224');
    expect(html).not.toContain('data-trio-mafia-animation');
  });

  it("does not write form submissions to a backend", async () => {
    const res = await darkMediaMigrationFetch(
      new Request("https://preview.example/api/lead.php", { method: "POST" }),
      envWith({}),
    );
    expect(res?.status).toBe(501);
  });
});

describe("audit fixes 2026-12-23", () => {
  it("fixes WhatsApp brand, works title, bidi, numerals, layering, menu, sw", async () => {
    const page =
      '<html lang="ar"><head></head><body>' +
      '<a href="https://wa.me/201094262726?text=%D9%85%D8%B1%D8%AD%D8%A8%D9%8B%D8%A7%20%D8%AF%D8%A7%D8%B1%D9%83%20%D9%85%D9%8A%D8%AF%D9%8A%D8%A7%D8%8C">wa</a>' +
      '<h2><span lang="en" dir="ltr">Now you can see them.</span></h2>' +
      "<p>يستشهد بك ChatGPT و Gemini. #Respect من ١٢ إلى ٢٠٢٧ اما او</p>" +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).not.toContain("%D8%AF%D8%A7%D8%B1%D9%83");
    expect(html).toContain("دلوقتي تقدر تشوفهم بنفسك.");
    expect(html).toContain("<bdi>ChatGPT</bdi>");
    expect(html).toContain("<bdi>#Respect</bdi>");
    expect(html).toContain("١٢ إلى ٢٠٢٧ أما أو");
    expect(html).toContain("data-trio-audit-fixes");
    expect(html).toContain(".sky{z-index:-2!important}");
    // No black veil over the night-city background (removed 2026-12-25).
    expect(html).not.toContain("rgba(5,6,5,.38)");
    expect(html).not.toContain("rgba(5,6,5,.55)");
    // Nor the legacy hero-bottom fade to solid bg covering the city glow.
    expect(html).toContain(".hero::after{display:none}");
    // Home works horizontal carousel on mobile only (2026-12-25).
    expect(html).toContain(
      "@media(max-width:799px){#work .work-grid{display:flex;gap:16px;overflow-x:auto;scroll-snap-type:x mandatory;",
    );
    expect(html).toContain("#work .work-card{flex:0 0 min(82vw,340px);scroll-snap-align:start}");
    // Home articles slider on mobile matched to the current live
    // original (2026-12-25): .is-home scopes it to home only, so the
    // blog grid is untouched; card min(84%,420px), gap 14, no controls.
    expect(html).toContain(
      ".is-home .post-grid{grid-auto-flow:column;grid-template-columns:none;grid-auto-columns:min(84%,420px);gap:14px;overflow-x:auto;scroll-snap-type:x mandatory;",
    );
    expect(html).toContain(".is-home .post-grid>*{scroll-snap-align:start;min-width:0}");
    // Melted-into-background fix (2026-12-25): guarantees/service rows
    // transparent again, solid cards back to var(--card), footer scrim
    // gradient + 4-track grid, city glow untouched.
    expect(html).not.toContain(".why__item,.eo__i");
    expect(html).not.toContain(".svc-row{background:");
    expect(html).toContain(
      ".testi__card,.work-card,.post-card a,.eo__i,.contact-quick a,.contact-list a,.contact-list .nolink{background-color:var(--card)!important}",
    );
    expect(html).toContain(
      ".ftr{background:linear-gradient(180deg,rgba(5,6,5,0),rgba(5,6,5,.5) 36%,rgba(5,6,5,.88))}",
    );
    expect(html).toContain(
      "@media(min-width:1100px){.ftr__top{grid-template-columns:1.4fr .9fr .8fr 1.4fr}}",
    );
    // Footer edges align with header/sections: no inline-end padding
    // shifting the footer container, and no 118px bottom padding — the
    // footer end space returns to the original (2026-12-25).
    expect(html).not.toContain(".ftr{padding-inline-end:104px}");
    expect(html).not.toContain(".ftr{padding-bottom:118px}");
    // Hero measurements = current live original final rules
    // (2026-12-25): small 22/3vw/42, big 46/7vw/98, live margins;
    // Arabic slogan two phrases sized to the live title height.
    expect(html).not.toContain("grid-template-columns:auto auto;justify-content:start");
    expect(html).not.toContain("clamp(32px,3.3vw,44px)");
    expect(html).not.toContain("clamp(72px,7.6vw,104px)");
    expect(html).toContain(
      ".hero__display .hl:nth-child(odd)>span{font-size:clamp(22px,3vw,42px)!important}",
    );
    expect(html).toContain(
      ".hero__display .hl:nth-child(even)>span{font-size:clamp(46px,7vw,98px)!important}",
    );
    expect(html).toContain(".hero__display{margin-bottom:clamp(20px,3vw,36px)}");
    // Arabic slogan = live Arabic-page hero sizes (measured
    // 2026-12-25 vs dark-media-agency.net/ar/): odd 18/2.45vw/34,
    // even 37/5.6vw/79. No fit scaling on page titles: every title
    // renders at the live clamp(40px,7.4vw,108px).
    expect(html).toContain(
      ".hero__display.hero__display--ar-slogan .hl:nth-child(1)>span{font-size:clamp(18px,2.45vw,34px)!important;line-height:1.3!important;white-space:nowrap}",
    );
    expect(html).toContain(
      ".hero__display.hero__display--ar-slogan .hl:nth-child(2)>span{font-size:clamp(37px,5.6vw,79px)!important;line-height:1.25!important;white-space:nowrap}",
    );
    expect(html).not.toContain("clamp(52px,7.75vw,112px)");
    expect(html).not.toContain(".phero__t--fit-services{font-size:");
    expect(html).not.toContain(".phero__t--fit-about{font-size:");
    expect(html).not.toContain(".phero__t--fit-contact{font-size:");
    expect(html).not.toContain(".cta-band__t--fit{font-size:");
    // English titles shortened to the live line space so they clear
    // the drawings at the live size (2026-12-25).
    const src = await import("../lib/dark-media-migration.server");
    expect(src.swapTypographyText("<span>Guides on websites,</span><span>systems</span>", "/blog/"))
      .toBe("<span>Guides on ads,</span><span>content</span>");
    // Live-original font system matched in full (2026-12-25): DarkText
    // faces + vars + type scale, tag Inter rule gone, Arabic-Indic
    // numerals kept, hero sizes matched to live final rules.
    expect(html).toContain("@font-face{font-family:DarkText;font-style:normal;font-weight:300 499;");
    expect(html).toContain("src:url(/assets/fonts/dark-text-ar-400.woff2?v=live-font-20261225)");
    expect(html).toContain("src:url(/assets/fonts/dark-text-la-700.woff2?v=live-font-20261225)");
    expect(html).toContain("src:url(/assets/fonts/dark-ar.woff2?v=live-font-20261225)");
    expect(html).toContain("--sans:DarkText,system-ui");
    expect(html).toContain("--mono:DarkText,system-ui,sans-serif");
    expect(html).toContain("--sub:DarkText,system-ui,sans-serif");
    expect(html).toContain("--disp:Dark,DarkText,system-ui,sans-serif");
    expect(html).toContain(":root{--t1:clamp(24px,2.6vw,34px);--t2:clamp(20px,2vw,26px);--t3:clamp(18px,1.5vw,20px);--t4:16px;--lh:1.7}");
    expect(html).toContain("html[lang=en]{--t1:clamp(26px,2.7vw,36px)");
    expect(html).toContain("html[lang] main .hero__sub{max-width:34em;font-size:clamp(18px,1.7vw,22px);color:var(--tx)}");
    expect(html).not.toContain("font-family:Inter,system-ui,sans-serif!important");
    expect(html).not.toContain(".eo__acr{font:600 15px");
    expect(html).toContain("main,.sec,.ftr{position:relative;z-index:0}");
    expect(html).toContain(".wrap{position:relative;z-index:1}");
    expect(html).not.toContain("NaN");
    expect(html).not.toContain("data-trio-bg-spiral");
    const sw = await darkMediaMigrationFetch(new Request("https://preview.example/sw.js"), envWith({}));
    expect(sw?.status).toBe(200);
  });

  it("matches proof section and case-shots to the current live original", async () => {
    const shot = (n: number) =>
      `<li data-reveal><figure><a href="/assets/img/proof/p${n}.webp" target="_blank" rel="noopener">` +
      `<img src="/assets/img/proof/p${n}.webp" alt="p${n}" width="1000" height="400" loading="lazy"></a>` +
      `<figcaption>old ${n}</figcaption></figure></li>`;
    const page =
      '<html lang="ar"><head></head><body><section class="sec" id="results"><div class="proof">' +
      '<p class="sh__s">وافق عميلان على نشر نتائجهما. الأول سحر كوزمتكس، بأرقام ميتا وتيك توك والمتجر في أكتوبر ونوفمبر ٢٠٢٦. والثاني Jewellerycom، بأرقام ميتا في مارس وأبريل ٢٠٢٦. ولا ننشر أرقام أي عميل إلا بإذنه.</p>' +
      `<ul class="proof__shots">${[1, 2, 3, 4, 5, 6].map(shot).join("")}</ul>` +
      "</div></section></body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("نتائج سحر كوزمتكس و Jewellerycom في ٢٠٢٦، منشورة بموافقتهما.");
    expect(html).toContain("سحر كوزمتكس · شوبيفاي");
    expect(html).toContain("٢٬٨٥٣ طلبًا");
    expect(html).toContain("١٬٢٧٨ عملية شراء");
    expect(html).toContain("أعلى عائد ١١٫٢٩ ضعف");
    expect(html.match(/افتح الصورة كاملة/g)).toHaveLength(6);
    expect(html).toContain('href="/assets/img/proof/p6.webp"');
    expect(html).not.toContain("old 1");
    // Numbers two columns on mobile, number above description.
    expect(html).toContain(".proof__n{flex-direction:column;justify-content:flex-start}");
    expect(html).toContain("@media(max-width:639px){.proof__nums{grid-template-columns:repeat(2,1fr)}");
    // Proof-shots snap slider at every width like the live
    // original's .prail: 440px cards, arrows + dots; mobile keeps
    // its 80vw card. No desktop three-column grid.
    expect(html).toContain(".proof-shot{flex:0 0 min(86%,440px);scroll-snap-align:start;min-width:0}");
    expect(html).toContain(".proof-shot{flex-basis:min(80vw,340px);padding:18px}");
    expect(html).not.toContain(".proof__shots{grid-template-columns:repeat(3");
    expect(html).toContain("proof-shots__ctl");
    expect(html).toContain("proof-shots__dots");
    // Case-study composition cropped like the live original.
    expect(html).toContain(".case-shots .browser{width:92%;margin-inline:auto}");
    expect(html).toContain(
      ".case-shots .browser--xl img{aspect-ratio:3/2;object-fit:cover;object-position:top}",
    );
    expect(html).toContain(".case-shots .phone{width:min(26%,300px);inset-inline-end:6%;bottom:0;z-index:2}");
    // All card borders orange at the pain/own value, hover stronger.
    expect(html).toContain(".work-card,.step,.testi__card");
    expect(html).toContain(".proof__n,.proof-shot,.offer-card,.own__col");
    expect(html).toContain("{border-color:rgba(217,106,53,.35)}");
    expect(html).toContain(".svc-card:hover,.work-card:hover");
    expect(html).toContain("{border-color:rgba(241,127,33,.65)}");
  });

  it("serves live font files from the new R2 prefix and drops Cairo rules", async () => {
    const page =
      '<html lang="ar"><head><style>html[lang=ar] body{font-family:Cairo,var(--sans);line-height:1.85}' +
      'html[lang=ar] .sh__t{font-family:Dark,Cairo,var(--sans)}</style></head><body><p>نص ١٢٣</p></body></html>';
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html": page,
      "dark-media-exact/fonts-live-20261225/dark-text-ar-400.woff2": "FONTBYTES",
    });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("html[lang=ar] body{font-family:var(--sans);line-height:1.85}");
    expect(html).toContain("html[lang=ar] .sh__t{font-family:Dark,var(--sans)}");
    expect(html).toContain("نص ١٢٣");
    const font = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/fonts/dark-text-ar-400.woff2?v=live-font-20261225"),
      env,
    );
    expect(font?.status).toBe(200);
    expect(font?.headers.get("content-type")).toContain("font/woff2");
    expect(await font?.text()).toBe("FONTBYTES");
  });

  it("removes the closing CTA band from home only, like the live original", async () => {
    const page =
      '<html lang="ar"><head></head><body><section class="sec blog-sec">مقالات</section>\n' +
      '<section class="cta-band"><div class="wrap cta-band__in"><h2 class="cta-band__t">أخبرنا بما تحتاجه.</h2></div></section>\n' +
      '<section class="sec contact-sec" id="book">تواصل</section></body></html>';
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html": page,
      "dark-media-exact/v4/pages/index.html": page,
      "dark-media-exact/v4/pages/ar/services/index.html": page,
    });
    for (const path of ["/ar/", "/"]) {
      const res = await darkMediaMigrationFetch(new Request(`https://preview.example${path}`), env);
      const html = (await res?.text()) ?? "";
      expect(html).not.toContain('class="cta-band"');
      expect(html).not.toContain("أخبرنا بما تحتاجه.");
      expect(html).toContain('class="sec blog-sec"');
      expect(html).toContain('class="sec contact-sec"');
    }
    const inner = await darkMediaMigrationFetch(
      new Request("https://preview.example/ar/services/"),
      env,
    );
    expect(await inner?.text()).toContain('class="cta-band"');
  });

  it("puts the owner slogan in the hero staggered lines, Arabic on AR and English on EN", async () => {
    const hero =
      '<p class="hero__display" aria-hidden="false">' +
      '<span class="hl"><span data-line>Built in</span></span>' +
      '<span class="hl"><span data-line class="em">the dark<span class="hl__dot">.</span></span></span>' +
      '<span class="hl hl--out"><span data-line>Designed to</span></span>' +
      '<span class="hl hl--out"><span data-line data-torch data-fill="stand out.">stand out.</span></span></p>';
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html": `<html lang="ar"><head></head><body>${hero}</body></html>`,
      "dark-media-exact/v4/pages/index.html": `<html lang="en"><head></head><body>${hero}</body></html>`,
    });
    // Arabic slogan on Arabic pages, English slogan on English pages
    // (Abdo, 2026-12-25), same staggered slots/sizes either way.
    const arRes = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const arHtml = (await arRes?.text()) ?? "";
    // Arabic hero: two whole phrases, RTL, no lang=en/dir=ltr left.
    expect(arHtml).toContain('<p class="hero__display hero__display--ar-slogan" aria-hidden="false" dir="rtl">');
    expect(arHtml).toContain('<span class="hl"><span data-line class="em">انت تتخيل،</span></span>');
    expect(arHtml).toContain('<span class="hl hl--out"><span data-line data-torch data-fill="واحنا نبدع">واحنا نبدع</span></span>');
    // Mobile-only four lines انت/تتخيل/ونحن/نبدع (Abdo: «على
    // الموبايل بس»), desktop two-phrase form above untouched.
    expect(arHtml).toContain('<p class="hero__display hero__display--ar-slogan-mobile" dir="rtl">');
    expect(arHtml).toContain('<span class="hl"><span data-line>انت</span></span>');
    expect(arHtml).toContain('<span class="hl"><span data-line class="em">تتخيل</span></span>');
    expect(arHtml).toContain('<span class="hl hl--out"><span data-line>ونحن</span></span>');
    expect(arHtml).toContain('<span class="hl hl--out"><span data-line data-torch data-fill="نبدع">نبدع</span></span>');
    expect(arHtml).not.toContain('hero__display" aria-hidden="false" lang="en"');
    expect(arHtml).not.toContain("you imagine we creat");
    const enRes = await darkMediaMigrationFetch(new Request("https://preview.example/"), env);
    const html = (await enRes?.text()) ?? "";
    expect(html).toContain('<span class="hl"><span data-line>you</span></span>');
    expect(html).toContain('<span class="hl"><span data-line class="em">imagine</span></span>');
    expect(html).toContain('<span class="hl hl--out"><span data-line>we</span></span>');
    expect(html).toContain('<span class="hl hl--out"><span data-line data-torch data-fill="creat">creat</span></span>');
    for (const page of [arHtml, html]) {
      expect(page).not.toContain("Built in");
      expect(page).not.toContain("the dark");
      expect(page).not.toContain("Designed to");
      expect(page).not.toContain("stand out.");
    }
  });

  it("lights interaction states orange and fills primary buttons orange", async () => {
    const page =
      '<html lang="ar"><head></head><body><a class="svc-row"><span class="svc-row__t">خدمة</span></a></body></html>';
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    // Service row, buttons, nav, fields, faq, carousel, marquee, cursor, lit scenes, CTA panel.
    expect(html).toContain(".svc-row:hover .svc-row__go,.svc-row:focus-visible .svc-row__go{border-color:#f17f21;background:#f17f21;color:#140b04}");
    expect(html).toContain(".btn--primary{background:#f17f21;color:#140b04;border-color:#f17f21}");
    expect(html).toContain(".btn--primary:hover{background:#ff8a26;color:#140b04;box-shadow:0 16px 36px -14px rgba(241,127,33,.55)}");
    expect(html).toContain(".btn--primary:focus-visible{background:#ff8a26;color:#140b04}");
    expect(html).toContain(".btn--primary:active{background:#d96a35;color:#140b04}");
    expect(html).toContain(".btn--ghost:hover{border-color:rgba(241,127,33,.65);color:#ff8a26}");
    expect(html).toContain(".nav a[aria-current]{color:#ff8a26");
    expect(html).toContain(".field input:focus,.field select:focus,.field textarea:focus{border-color:#f17f21");
    expect(html).toContain(".faq__item[open] .faq__ic{color:#ff8a26}");
    expect(html).toContain(".testi__dots button[aria-current=true]::before{background:#f17f21}");
    expect(html).toContain(".marq__i:hover{color:#ff8a26}");
    expect(html).toContain(".cur.is-view{background:#f17f21");
    expect(html).toContain(".manifesto span.em.is-lit{color:#ff8a26");
    expect(html).toContain(".cta-band__in{border-color:rgba(217,106,53,.35)}");
    // Body text variables are not remapped; only the primary fill
    // itself went orange, classified, not via --em/--gl.
    expect(html).not.toContain("--tx:#f17f21");
    expect(html).not.toContain("--em:#f17f21");
  });

  it("unifies ownership identity on both columns alike: tint, orange marks and titles", async () => {
    const page =
      '<html lang="ar"><head></head><body><div class="own__cols">' +
      '<div class="own__col own__col--rent"><h3 class="own__h">على منصة</h3><ul><li>رسوم شهرية.</li></ul></div>' +
      '<div class="own__col own__col--own"><h3 class="own__h">على نظامك الخاص</h3><ul><li>الكود باسمك.</li></ul></div>' +
      "</div></body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    // Abdo corrected the scope: «طبقها على العمودين زي بعض» — the
    // softened tint, title colour and mark colour target both
    // columns through the shared .own__col class, not --own alone.
    expect(html).toContain(".own__col{background:linear-gradient(135deg,rgba(241,127,33,.055),transparent 75%)}");
    expect(html).toContain(".own__col .own__h{color:#ff8a26}");
    expect(html).toContain(".own__col li::before{border-color:#f17f21}");
    // Rent marks are dashes painted by background, own marks are
    // checks painted by border; both end up the same orange.
    expect(html).toContain(".own__col--rent li::before{background:#f17f21}");
    expect(html).not.toContain(".own__col--own{background");
  });
  it("removes discontinued services and reorders marketing-first", async () => {
    const row = (href: string, title: string) =>
      `<li data-reveal style="--d:1"><a class="svc-row" href="${href}"><h3 class="svc-row__t">${title}</h3></a></li>`;
    const page =
      '<html lang="ar"><head></head><body><ul class="svc-index">' +
      row("/ar/web-development-services/", "المواقع الإلكترونية") +
      row("/ar/web-app-development-services/", "تطبيقات الويب والأنظمة") +
      row("/ar/services/erp-crm-business-systems/", "أنظمة ERP و CRM") +
      row("/ar/services/ecommerce/", "المتاجر الإلكترونية") +
      row("/ar/services/app-development/", "تطبيقات الموبايل") +
      row("/ar/services/brand-identity/", "الهوية البصرية") +
      row("/ar/services/digital-marketing/", "الإعلانات والتسويق") +
      row("/ar/services/seo/", "محركات البحث والذكاء الاصطناعي") +
      row("/ar/services/business-development/", "استراتيجية النمو") +
      row("/ar/services/social-media-content/", "المحتوى والسوشيال ميديا") +
      row("/ar/services/business-automation/", "أتمتة الأعمال") +
      row("/ar/services/filming-video-editing/", "التصوير والمونتاج") +
      "</ul>" +
      '<select name="service"><option value="web_app">تطبيق ويب</option>' +
      '<option value="digital_marketing">إعلانات</option>' +
      '<option value="filming">التصوير والمونتاج</option></select>' +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    const order = [...html.matchAll(/class="svc-row" href="([^"]+)"/g)].map((m) =>
      m[1].split("/").filter(Boolean).pop(),
    );
    expect(order).toEqual([
      "digital-marketing", "social-media-content", "filming-video-editing",
      "brand-identity", "seo", "business-development",
      "web-development-services", "ecommerce", "business-automation",
    ]);
    expect(html).not.toContain("web-app-development-services");
    expect(html).not.toContain("erp-crm-business-systems");
    expect(html).not.toContain("app-development");
    expect(html).toContain(">المونتاج</h3>");
    expect(html).not.toContain('value="web_app"');
    expect(html.indexOf('value="digital_marketing"')).toBeLessThan(
      html.indexOf('value="filming"'),
    );
    // Removed service pages permanently redirect to the services index.
    for (const path of [
      "/ar/web-app-development-services/",
      "/ar/services/erp-crm-business-systems/",
      "/services/app-development/",
    ]) {
      const r = await darkMediaMigrationFetch(
        new Request(`https://preview.example${path}`),
        envWith({}),
      );
      expect(r?.status).toBe(301);
      expect(r?.headers.get("location")).toContain("/services/");
    }
  });

  it("rewrites copy in gang voice, same structure (2026-12-25)", async () => {
    const page =
      '<html lang="ar"><head><title>شركة تسويق رقمي ومحتوى وإعلانات في مصر | تريو فايب</title></head><body>' +
      "<p>فريق واحد يدير إعلاناتك ومحتواك، ويصمم هويتك ويبني موقعك بكود خاص، فتجلب الإعلانات العملاء إلى مكان جاهز لاستقبالهم. بدأنا في القاهرة، ويعمل فريقنا اليوم من جميع أنحاء العالم.</p>" +
      "<h2>ابدأ معنا بخدمة واحدة، أو سلّمنا المشروع كله.</h2>" +
      "<p>صفحة الهبوط من ٣ إلى ٧ أيام عمل، وموقع الشركة من ٧ إلى ١٢، والمتجر من ١٢ إلى ٢٠، والإصدار الأول من التطبيق أو النظام من ١٥ إلى ٢٥ يوم عمل. والاختبار والتتبّع جزء من كل مدة.</p>" +
      "<h2>ما الذي تخطط له؟</h2>" +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("عصابة ماركيتنج بتشتغل في الضلمة");
    expect(html).toContain("تسع عمليات. عصابة واحدة.");
    expect(html).toContain("قولنا عايز تبيع إيه، وإحنا نرسم العملية.");
    expect(html).not.toContain("الإصدار الأول من التطبيق أو النظام");
    expect(html).toContain("الهوية البصرية من ٧ إلى ١٢");
    // Unsettled claims and prices stay untouched.
    expect(html).toContain("شركة تسويق رقمي ومحتوى وإعلانات في مصر | تريو فايب");
  });

  it("cleans about page remnants, gang voice, founders named (2026-12-25)", async () => {
    const tool = (n: string) => `<li class="tool"><span>${n}</span></li>`;
    const page =
      '<html lang="ar"><head></head><body>' +
      '<h1 class="phero__t" data-reveal><span class="pl pl--1"><span>تسع سنوات</span></span> <span class="pl pl--2"><span>من الإعلانات</span></span> <span class="pl pl--3"><span>والمحتوى والحملات.</span></span></h1>' +
      '<p class="phero__l" data-reveal>مقدمة قديمة</p>' +
      '<h2 class="sh__t">ست عادات نلتزم بها.</h2><ol class="habits__list">' +
      [1,2,3,4,5,6].map((n) => `<li class="habit" data-reveal><span class="habit__k"><span class="habit__n">٠${n}</span></span><h3>عادة ${n}</h3><p>نص ${n}</p></li>`).join("") +
      '</ol>' +
      "<p>أطلقنا تريو فايب في القاهرة عام ٢٠١٧، وأول عميل كان معانا قبل الإطلاق بنحو شهرين. النهارده إحنا عصابة ماركيتنج: إعلانات ومحتوى ومونتاج وهوية، ومواقع ومتاجر بتستقبل العميل. عملاؤنا من مصر والخليج إلى جميع أنحاء العالم.</p>" +
      '<p class="statement statement--sm lightup" data-manifesto><span>ظللنا</span> </p>' +
      '<p class="statement statement--sm lightup" data-manifesto><span>فجمعنا</span> </p>' +
      "<p>أكثر من ١٥٠ مشروعًا أغلبها برمجيات وأنظمة CRM. وفريق من جميع أنحاء العالم وأنظمتنا الخاصة لربط ERP وإدارة العملاء.</p>" +
      '<div class="tglobe__core"><strong class="tglobe__n">محمد عبد الله</strong><span class="tglobe__r">المؤسس وقائد التسويق والنمو</span></div>' +
      '<dl class="stack__g">' +
      `<div><dt>الهوية والتصميم</dt><dd><ul>${tool("Figma")}</ul></dd></div>` +
      `<div><dt>الويب والأنظمة</dt><dd><ul>${tool("HTML")}${tool("Laravel")}${tool("FastAPI")}</ul></dd></div>` +
      `<div><dt>الموبايل</dt><dd><ul>${tool("Flutter")}</ul></dd></div>` +
      `<div><dt>النمو والقياس</dt><dd><ul>${tool("Meta Ads")}</ul></dd></div>` +
      '</dl><section class="cta-band"><h2 class="cta-band__t"><span class="pl pl--1"><span>أخبرنا بما تحتاجه.</span></span> <span class="pl pl--2"><span>النطاق والسعر خلال ١٢ ساعة.</span></span></h2><p class="cta-band__x">نص قديم</p></section>' +
      '<dl class="stats"><div class="stat" data-reveal style="--d:0"><dt>مشروع سلّمناه منذ ٢٠١٧</dt><dd>+١٥٠</dd></div><div class="stat" data-reveal style="--d:1"><dt>سنوات من العمل مع العملاء</dt><dd>٩</dd></div><div class="stat" data-reveal style="--d:3"><dt>متوسط تقييمنا على جوجل</dt><dd>٥٫٠</dd></div></dl>' +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/about/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/about/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("انت تتخيل، واحنا نبدع");
    expect(html).not.toContain("you imagine we creat");
    // Second approved About copy, same slots.
    expect(html).toContain("بدأنا من سؤال بسيط:");
    expect(html).toContain("العميل راح فين");
    expect(html).toContain("كل حملة بتبدأ بلحظة اهتمام");
    expect(html).toContain("أربع قواعد ما بنكسرهاش.");
    expect(html).toContain("<h3>بنبدأ من العميل</h3>");
    expect(html).toContain("<h3>شغلك يفضل بتاعك</h3>");
    expect((html.match(/class="habit"/g) ?? []).length).toBe(4);
    expect(html).toContain("العميل بيقف فين قبل ما يشتري؟");
    expect(html).toContain("عرض مكتوب بالنطاق والمدة والسعر خلال ١٢ ساعة");
    // Founders: two balanced cards in the council core, not one crammed line.
    expect(html).toContain('<div class="founders"><div class="founder"><span class="founder__av" aria-hidden="true">ع</span><strong class="founder__n">عبدالرحمن عثمان</strong><span class="founder__r">مؤسس وقائد التسويق والنمو</span></div><div class="founder"><span class="founder__av" aria-hidden="true">م</span><strong class="founder__n">مؤمن طارق</strong>');
    expect(html).not.toContain(">عبدالرحمن عثمان ومؤمن طارق<");
    expect(html).toContain(".founders{display:grid;grid-template-columns:1fr 1fr;gap:10px}");
    expect(html).not.toContain("محمد عبد الله");
    expect(html).toContain("أكثر من ١٥٠ مشروعًا في الإعلانات والمحتوى والمونتاج والهوية والمواقع والمتاجر");
    expect(html).not.toContain("CRM");
    expect(html).not.toContain("ERP");
    expect(html).not.toContain("Flutter");
    expect(html).not.toContain("Laravel");
    expect(html).toContain("<dt>المواقع والمتاجر</dt>");
    expect(html.indexOf("النمو والقياس")).toBeLessThan(html.indexOf("الهوية والتصميم"));
    expect(html).not.toContain("قولنا عايز تبيع إيه.");
    expect(html).toContain("<span>كنا</span>");
    expect(html).toContain("<span>٢٢٨</span>");
    // Fourth stat: 7.6x Meta ad-spend return fills the stats grid.
    expect(html).toContain('<div class="stat" data-reveal style="--d:4"><dt>عائد الإنفاق على إعلانات ميتا</dt><dd>٧٫٦×</dd></div></dl>');
    expect((html.match(/class="stat"/g) ?? []).length).toBe(4);
    // Tools icons: colour only to identity orange, all states.
    expect(html).toContain(".stack .tool__ic{color:#f17f21}");
    expect(html).toContain(".js .stack:not(.is-in) .tool__ic{color:#f17f21}");
    expect(html).toContain(".stack .tool:hover .tool__ic{color:#ff8a26;filter:drop-shadow(0 0 8px rgba(241,127,33,.7))}");
    expect(html).toContain("@keyframes toolon{0%{color:#f17f21;filter:none}45%{color:#ff8a26;filter:drop-shadow(0 0 7px rgba(241,127,33,.55))}100%{color:#f17f21;filter:none}}");
  });

  it("author name Abdelrhman Osman everywhere (2026-12-25)", async () => {
    const page =
      '<html lang="ar"><head><script type="application/ld+json">' +
      '{"founder":{"@type":"Person","name":"Mohamed Abdallah","jobTitle":"Founder"},' +
      '"author":{"@type":"Person","name":"Mohamed Abdallah","url":"/ar/about/"}}</script></head><body>' +
      "<span>بقلم محمد عبد الله</span>" +
      '<div class="author"><p class="author__n">محمد عبد الله</p></div>' +
      "<span>By Mohamed Abdallah</span>" +
      '<div class="author"><p class="author__n">Mohamed Abdallah</p></div>' +
      '<span class="nw">Mohamed-Abdallah@</span>' +
      '<span class="team__av" aria-hidden="true">م</span>' +
      "<strong>Mohamed Ezzat</strong>" +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/blog/x/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/x/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).not.toContain("محمد عبد الله");
    expect(html).not.toContain("Mohamed Abdallah");
    expect(html).not.toContain("Mohamed-Abdallah@");
    expect(html).toContain("بقلم عبدالرحمن عثمان");
    expect(html).toContain('<p class="author__n">عبدالرحمن عثمان</p>');
    expect(html).toContain("By Abdelrhman Osman");
    expect(html).toContain('"name":"Abdelrhman Osman","jobTitle":"Founder"');
    expect(html).toContain('<span class="nw">Abdelrhman-Osman@</span>');
    expect(html).toContain('<span class="team__av" aria-hidden="true">ع</span>');
    // Client testimonial name is not the author name; untouched.
    expect(html).toContain("Mohamed Ezzat");
  });

  it("articles rewritten, cancelled deleted with 301, new added (2026-12-25)", async () => {
    const page =
      '<html lang="ar"><head><title>old</title><meta name="description" content="old">' +
      '<meta property="og:title" content="old"><meta property="og:description" content="old">' +
      '<link rel="canonical" href="https://triovibe.agency/ar/blog/website-cost-egypt/">' +
      '<script type="application/ld+json">{"@type":"BlogPosting","headline":"old","description":"old","inLanguage":"ar"}</script></head><body>' +
      '<h1 class="phero__t phero__t--post" data-reveal>old</h1><p class="article__dek" data-reveal>old</p>' +
      '<nav class="toc"><ol><li><a href="#section-1">old</a></li></ol></nav>' +
      '<div class="prose prose--article"><p>old body</p><div class="author"><p class="author__n">x</p></div></div>' +
      '<a href="/ar/blog/erp-system-egypt/">deleted card</a></body></html>';
    const env = envWith({ "dark-media-exact/v4/pages/ar/blog/website-cost-egypt/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/website-cost-egypt/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).not.toContain("old body");
    expect(html).toContain("FAQPage");
    expect(html).toContain("أسئلة شائعة");
    expect(html).toContain("/ar/blog/business-automation-whatsapp-egypt/");
    expect(html).not.toContain("/ar/blog/erp-system-egypt/");
    const gone = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/erp-system-egypt/"), env);
    expect(gone?.status).toBe(301);
    expect(gone?.headers.get("location")).toContain("/ar/blog/business-automation-whatsapp-egypt/");
    const fresh = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/meta-ads-management-egypt/"), env);
    const freshHtml = (await fresh?.text()) ?? "";
    expect(fresh?.status).toBe(200);
    expect(freshHtml).toContain("إدارة إعلانات ميتا");
    expect(freshHtml).toContain("canonical\" href=\"https://triovibe.agency/ar/blog/meta-ads-management-egypt/\"");
    // New articles carry rich elements, not a flat text template.
    expect(freshHtml).toContain("<table>");
    expect(freshHtml).toContain("<ol>");
    expect(freshHtml).toContain('class="readnext"');
  });

  it("articles keep original rich structure, not flat summary (2026-12-25)", async () => {
    const rich =
      '<html lang="ar"><head><title>old</title><meta name="description" content="old">' +
      '<meta property="og:title" content="old"><meta property="og:description" content="old">' +
      '<script type="application/ld+json">{"@type":"BlogPosting","headline":"old","description":"old","inLanguage":"ar"}</script></head><body>' +
      '<h1 class="phero__t">old</h1><p class="article__dek">old</p><nav class="toc"><ol></ol></nav>' +
      '<div class="prose prose--article"><p class="lead">مقدمة أصلية</p>' +
      '<h2>قسم أول</h2><p>نص</p><table><tbody><tr><td>خدمة</td><td>٩٠٠٠</td></tr><tr><td>تطبيق ويب</td><td>١</td></tr></tbody></table>' +
      '<h2>قسم ثان</h2><figure class="post-fig"><img src="/assets/img/blog/x.webp" alt="x"><figcaption>تعليق الصورة</figcaption></figure>' +
      '<h3>عنوان فرعي أصلي</h3><ol><li>خطوة أولى</li><li>خطوة ثانية</li></ol>' +
      '<aside class="readnext"><p class="readnext__h">اقرأ التالي</p><a href="/ar/blog/website-cost-egypt/">مقال</a></aside>' +
      '<div class="author"><p>بقلم عبدالرحمن عثمان</p></div></div></body></html>';
    const env = envWith({ "dark-media-exact/v4/pages/ar/blog/discounts-2027/index.html": rich });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/discounts-2027/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain("<table>");
    expect(html).toContain("تعليق الصورة");
    expect(html).toContain("خطوة أولى");
    expect(html).toContain('class="readnext"');
    expect(html).toContain("عنوان فرعي أصلي");
    expect(html).not.toContain("<td>تطبيق ويب</td>");
    expect((html.match(/<h2[ >]/g) ?? []).length).toBeGreaterThanOrEqual(2);
  });
  it("article enhancements: prices, case proof, author, new covers (2026-12-25)", async () => {
    const page =
      '<html lang="ar"><head><title>old</title><meta name="description" content="old">' +
      '<meta property="og:title" content="old"><meta property="og:description" content="old">' +
      '<meta property="og:image" content="https://triovibe.agency/assets/img/trio-vibe-og-v2-20261222.jpg">' +
      '<meta property="og:image:alt" content="old">' +
      '<script type="application/ld+json">{"@type":"BlogPosting","headline":"old","description":"old","inLanguage":"ar","datePublished":"2026-09-14T10:00:00+03:00","dateModified":"2026-10-09T07:02:14+03:00"}</script></head><body>' +
      '<h1 class="phero__t phero__t--post">old</h1><p class="article__dek">old</p>' +
      '<p class="article__meta"><span>بقلم عبدالرحمن عثمان</span><time datetime="2026-09-14">١٤ سبتمبر ٢٠٢٦</time><span>آخر تحديث ٩ أكتوبر ٢٠٢٦</span></p>' +
      '<div class="post-head__art" data-reveal><svg class="pa pa--hero crew-cover" data-crew-cover="website-cost-egypt"><rect/></svg></div>' +
      '<nav class="toc"><ol></ol></nav>' +
      '<div class="prose prose--article"><p class="lead">مقدمة</p><h2>قسم</h2><p>نص</p>' +
      '<div class="author"><p class="author__n">عبدالرحمن عثمان</p><p class="author__x">بايو قديم</p></div></div></body></html>';
    const env = envWith({ "dark-media-exact/v4/pages/ar/blog/website-cost-egypt/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/meta-ads-management-egypt/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).toContain('data-crew-cover="meta-ads-management-egypt"');
    expect(html).not.toContain('data-crew-cover="website-cost-egypt"');
    expect(html).toContain("/ar/portfolio/sehr-cosmetics/");
    expect(html).toContain("الدليل من شغلنا");
    expect(html).toContain("قائد التسويق والنمو");
    expect(html).toContain("آخر تحديث ٢٥ ديسمبر ٢٠٢٦");
    expect(html).toContain('"dateModified":"2026-12-25');
    expect(html).toContain("<table>");
  });
  it("trio particle hero behind slogan on home only, city kept (2026-12-25)", async () => {
    const home =
      '<html lang="ar"><head></head><body><section class="hero" aria-labelledby="hero-t">' +
      '<div class="wrap hero__in"><div class="hero__foot"></div><div class="hero__trust">t</div></div></section></body></html>';
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html": home,
      "dark-media-exact/v4/pages/index.html": home.replace('lang="ar"', 'lang="en"'),
      "dark-media-exact/v4/pages/ar/about/index.html": home,
    });
    for (const url of ["https://preview.example/ar/", "https://preview.example/"]) {
      const html = (await (await darkMediaMigrationFetch(new Request(url), env))?.text()) ?? "";
      expect(html).toContain('class="hero hero--trio"');
      expect(html).toContain(
        '<canvas class="hero__trio" aria-hidden="true"></canvas>' +
          '<div class="hero__trio-shade" aria-hidden="true"></div>' +
          '<div class="wrap hero__in">',
      );
      expect(html).toContain("/assets/js/trio-hero-particles.js?v=trio-pro-v4b-20261225");
      expect(html).toContain("data-trio-hero-particles");
      expect(html).toContain("max-width:none!important");
    }
    const about = (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/about/"), env))?.text()) ?? "";
    expect(about).not.toContain("hero__trio");
    const js = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/js/trio-hero-particles.js"),
      env,
    );
    expect(js?.status).toBe(200);
    const jsText = (await js?.text()) ?? "";
    expect(jsText).toContain("__trioParticles");
    expect(jsText).toContain("hero__trio-ghost");
    expect(jsText).toContain("breathing");
    expect(jsText).toContain("__measureTrioHead");
    // Mobile composition + ghost alignment (2026-12-25): 112%W trio,
    // ghost never squeezed by the site img max-width rule, and the
    // cinematic light sweep runs in the shader.
    expect(jsText).toContain("pw=W*1.12");
    expect(jsText).toContain("sweep");
    // Shader newlines must stay escaped in the served script or it
    // is a syntax error and the trio never appears.
    expect(jsText).toContain("aFig;\\nuniform");
    expect(jsText).toContain("vEdge=head;\\n float band");
    expect(jsText.length).toBeGreaterThan(60000);
  });
  it("hero restored: rotating line and buttons original, mobile paragraph hidden (2026-12-25)", async () => {
    const hero =
      '<section class="hero" aria-labelledby="hero-t"><div class="wrap hero__in">' +
      '<p class="term term--ar" aria-hidden="true"><span class="term__p">&gt;</span> نبني الآن: <b data-type="[&quot;مواقع إلكترونية&quot;]">مواقع إلكترونية</b><i class="term__c"></i></p>' +
      '<div class="hero__foot"><p class="hero__sub" data-reveal>إحنا Trio Vibe، عصابة ماركيتنج بتشتغل في الضلمة ونتايجها بتتشاف في النور. فريق واحد يدير إعلاناتك ومحتواك ومونتاجك وهويتك، ويبني موقعك أو متجرك، عشان العميل يوصل لمكان جاهز يشتري منه. بدأنا في القاهرة وبنشتغل مع عملاء في مصر والخليج.</p>' +
      '<div class="hero__cta" data-reveal><a class="btn btn--primary btn--lg" href="#book">احجز استشارة مجانية</a>' +
      '<a class="btn btn--ghost btn--lg" href="/ar/project-cost-calculator/">احسب تكلفة مشروعك</a>' +
      '<a class="link hero__work" href="/ar/portfolio/">شاهد أعمالنا</a></div></div>' +
      '<div class="hero__trust" data-reveal><span>تقييم ٥٫٠ على جوجل، و١٠٠٪ يرشّحوننا على فيسبوك</span>' +
      '<span class="sep" aria-hidden="true"></span><span>+١٥٠ مشروع سلّمناه منذ ٢٠١٧</span></div>' +
      "</div></section>";
    const home = `<html lang="ar"><head></head><body>${hero}</body></html>`;
    const env = envWith({
      "dark-media-exact/v4/pages/ar/index.html": home,
      "dark-media-exact/v4/pages/ar/about/index.html": home,
    });
    const html = (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env))?.text()) ?? "";
    // Lightening reverted at Abdo direction: rotating line, full
    // paragraph, trust claims and work link back in original places.
    expect(html).toContain("نبني الآن");
    expect(html).toContain("بدأنا في القاهرة وبنشتغل");
    expect(html).toContain("يرشّحوننا على فيسبوك");
    expect(html).toContain("+١٥٠ مشروع سلّمناه منذ ٢٠١٧");
    expect(html).toContain('<a class="link hero__work" href="/ar/portfolio/">شاهد أعمالنا</a>');
    expect(html.indexOf('class="link hero__work"')).toBeLessThan(html.indexOf('class="hero__trust"'));
    // Mobile-only polish (Abdo: «الموبايل بس»): paragraph hidden,
    // luxury slogan, equal side-by-side buttons — all inside the
    // max-width:820px block so desktop stays exactly as it was.
    expect(html).toContain("@media(max-width:820px){.hero--trio .hero__sub{display:none}");
    // Four-line Arabic slogan right-aligned RTL on mobile (Abdo phone
    // photo: it sat on the left because AUDIT_CSS align-items:flex-end
    // outranked the mobile rule; in RTL flex-end is the left edge).
    expect(html).toContain("html[lang=ar] .hero--trio .hero__display--ar-slogan-mobile{display:flex;flex-direction:column;align-items:flex-start;text-align:right;direction:rtl;width:100%;margin-inline:0}");
    expect(html).not.toContain(".hero--trio .hero__cta{display:flex;flex-wrap:nowrap");
    // Slogan colours restored to the original site colours (Abdo:
    // same method/colours as the rest of the sections); the added
    // luxury gradient/glow is gone from the slogan rules.
    expect(html).not.toContain("hero__display--ar-slogan-mobile .hl:nth-child(2)>span{background:linear-gradient");
    expect(html).not.toContain("drop-shadow(0 6px 22px rgba(241,127,33,.28))");
    // Particles stop drawing when the hero scrolls out of view
    // (tab-hide already stopped the loop).
    const js = await (await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/js/trio-hero-particles.js"), env))?.text() ?? "";
    expect(html).toContain(".is-home .proc:not(.is-pin) .step{display:grid;grid-template-columns:44px minmax(0,1fr);padding:16px 0}");
    // SEO/ecommerce steps are .vflow: numbered circle restored,
    // square crew-step-seal drawing hidden (Abdo phone photo).
    expect(html).toContain(".vflow .vflow__n.crew-step-seal{position:absolute;display:grid!important;place-items:center;width:35px!important;height:35px!important;border-radius:50%!important");
    expect(html).toContain(".vflow .vflow__n.crew-step-seal svg{display:none!important}");
    expect(js).toContain("IntersectionObserver");
    expect(js).toContain("visible=en[0].isIntersecting");
    const about = (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/about/"), env))?.text()) ?? "";
    expect(about).toContain("نبني الآن");
  });

  it("services seal bell becomes logo T cropped from real logo (2026-12-25)", async () => {
    const seal =
      '<html lang="ar"><head></head><body><svg class="fam__svg crew-family" viewBox="0 0 440 520">' +
      '<g transform="translate(220 59)"><circle r="42" fill="#0c0907" stroke="#f17f21" stroke-width="1.5"/>' +
      '<circle r="35" fill="none" stroke="#d96a35" stroke-dasharray="1 4"/>' +
      '<path d="M-18 7Q0 17 18 7L12 0L9-13L2-16L0-11L-2-16L-9-13L-12 0Z" fill="#f17f21" fill-opacity=".2" stroke="#ffffff"/>' +
      '<text y="28" fill="#f17f21" font-size="7" text-anchor="middle">TRIO VIBE</text></g></svg></body></html>';
    const env = envWith({ "dark-media-exact/v4/pages/ar/services/index.html": seal });
    const html =
      (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/services/"), env))?.text()) ?? "";
    expect(html).not.toContain("M-18 7Q0 17 18 7");
    expect(html).toContain('translate(-18 -15.33) scale(0.043849) translate(-613 -2048)');
    expect(html).toContain('fill="#f17f21" fill-rule="evenodd"');
    expect(html).toContain('fill="#d96a35" fill-rule="evenodd"');
    expect(html).toContain(">TRIO VIBE</text>");
    expect(html).toContain('<circle r="42"');
  });
  it("removed-service remnants cleaned and GEO files served (2026-12-25)", async () => {
    const page =
      '<html lang="ar"><head></head><body>' +
      '<b data-type="[&quot;مواقع إلكترونية&quot;,&quot;تطبيقات موبايل&quot;,&quot;أنظمة ERP&quot;,&quot;أنظمة CRM&quot;,&quot;متاجر إلكترونية&quot;,&quot;هويات بصرية&quot;,&quot;حملات إعلانية&quot;]">مواقع إلكترونية</b>' +
      '<figure class="testi__card"><blockquote><p>أسرع وأفضل فريق لبناء تطبيق ويب متكامل.</p></blockquote></figure>' +
      '<figure class="testi__card"><blockquote><p>شهادة عن الإعلانات تبقى.</p></blockquote></figure>' +
      '<p>تطبيقات الويب والأنظمة</p><p>نظام أعمال · تطبيق موبايل</p>' +
      '<p>صورنا الفريق في مقر الشركة، وأنتجنا سلسلة فيديوهات: ريلز.</p>' +
      '<details class="faq__item"><summary><span>Flutter أم React Native؟</span></summary><div class="faq__a"><p>x</p></div></details>' +
      '<script type="application/ld+json">{"@type":"FAQPage","mainEntity":[{"@type":"Question","name":"Flutter أم React Native؟","acceptedAnswer":{"@type":"Answer","text":"x"}},{"@type":"Question","name":"سؤال باقي؟","acceptedAnswer":{"@type":"Answer","text":"y"}}]}</script>' +
      '<p>تريو فايب للإبداع الرقمي، شارع عباس العقاد، مدينة نصر، القاهرة، مصر.</p>' +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/index.html": page });
    const html =
      (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env))?.text()) ?? "";
    expect(html).not.toContain("تطبيقات موبايل");
    expect(html).not.toContain("أنظمة ERP");
    expect(html).toContain("حملات إعلانية");
    expect(html).not.toContain("لبناء تطبيق ويب");
    expect(html).toContain("شهادة عن الإعلانات تبقى");
    expect(html).toContain("المواقع والأتمتة");
    expect(html).toContain("موقع وإعلانات · أتمتة متابعة");
    expect(html).not.toContain("صورنا الفريق");
    expect(html).toContain("منتجنا سلسلة فيديوهات من مواد العميل");
    expect(html).not.toContain("Flutter");
    expect(html).toContain("سؤال باقي؟");
    expect(html).not.toContain("عباس العقاد");
    for (const path of ["/llms.txt", "/ar/llms.txt", "/pricing.md", "/ar/pricing.md", "/llms-full.txt", "/ar/llms-full.txt"]) {
      const res = await darkMediaMigrationFetch(new Request(`https://preview.example${path}`), envWith({}));
      expect(res?.status).toBe(200);
      const body = (await res?.text()) ?? "";
      expect(body).toContain("Trio Vibe");
      expect(body).not.toMatch(/ERP|Flutter|mobile apps|تطبيقات موبايل|عباس العقاد/);
    }
    const llms = await (await darkMediaMigrationFetch(new Request("https://preview.example/llms.txt"), envWith({})))?.text();
    expect(llms).toContain("EGP 900 / $19 per reel");
    expect(llms).toContain("no branch offices");
    const arLlms = await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/llms.txt"), envWith({})))?.text();
    expect(arLlms).toContain("الإعلانات والتسويق");
    expect(arLlms).toContain("ليس لها فروع");
    const contact = envWith({
      "dark-media-exact/v4/pages/ar/contact/index.html":
        '<html lang="ar"><head></head><body><figure class="orion hsky hsky--umi" data-entrance><svg viewBox="0 0 440 400"><g transform="translate(60 50)"><text class="sym__n">السماعة</text><text class="sym__n">القرص</text></g></svg><figcaption class="orion__cap">التليفون — كلمنا عن إعلاناتك أو محتواك أو هويتك أو موقعك أو متجرك، أو احجز استشارة مجانية ٣٠ دقيقة في القاهرة.</figcaption></figure></body></html>',
    });
    const contactHtml =
      (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/contact/"), contact))?.text()) ?? "";
    expect(contactHtml).toContain("رد خلال ساعات");
    expect(contactHtml).toContain("عرض خلال ١٢ ساعة");
    expect(contactHtml).not.toContain("السماعة");
    expect(contactHtml).toContain('transform="translate(-24 -28) scale(1.28)"');
    expect(contactHtml).toContain("كلّمنا عن اللي عايز تبيعه");
    expect(contactHtml).toContain(".sym__n,.hsky__n{font:600 15px");
  });

  it("page drawings use the cigar canvas method, services original restored (2026-12-25)", async () => {
    const fig = (cls: string) =>
      `<figure class="${cls}" data-entrance><span class="orion__shine" aria-hidden="true"></span><svg viewBox="0 0 440 400"><text>رسم</text></svg><figcaption class="orion__cap">x</figcaption></figure>`;
    const page =
      '<html lang="ar"><head></head><body>' +
      fig("orion hsky hsky--cassiopeia") +
      fig("orion hsky hsky--dipper") +
      fig("orion hsky hsky--umi") +
      fig("orion hsky hsky--pleiades") +
      fig("orion fam") +
      fig("habits__sky") +
      "</body></html>";
    const env = envWith({ "dark-media-exact/v4/pages/ar/blog/index.html": page });
    const html =
      (await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/"), env))?.text()) ?? "";
    for (const kind of ["pen", "magnifier", "phone", "briefcase", "fedora"])
      expect(html).toContain(`data-trio-drawing="${kind}"`);
    // Services drawing restored to the original: no canvas, no tags,
    // one scene only; other drawings hide the authored SVG at once.
    expect(html).not.toContain('data-trio-drawing="family"');
    expect(html).toContain(".trio-drawing>svg{display:none}");
    expect(html).toContain(".fam__svg{filter:drop-shadow");
    expect(html.match(/<canvas class="trio-drawing__c"/g)).toHaveLength(5);
    expect(html.match(/<span class="cigar__tag cigar__tag--a">/g)).toHaveLength(5);
    expect(html.match(/<span class="cigar__tag cigar__tag--b">/g)).toHaveLength(5);
    expect(html).toContain("أدلة عملية");
    expect(html).toContain("رد خلال ساعات");
    expect(html).toContain('src="/assets/js/trio-page-drawings.js?v=cigar-drawings-20261225"');
    expect(html).toContain("data-trio-page-drawings");
    // Authored SVG fallback retained for no-JS.
    expect(html.match(/<svg viewBox="0 0 440 400">/g)).toHaveLength(6);
    const res = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/js/trio-page-drawings.js"),
      envWith({}),
    );
    expect(res?.status).toBe(200);
    const js = (await res?.text()) ?? "";
    for (const kind of ["pen", "magnifier", "phone", "briefcase", "family", "fedora"])
      expect(js).toContain(`${kind}:function`);
    expect(js).toContain("createConicGradient");
    expect(js).toContain("IntersectionObserver");
    expect(js).toContain("prefers-reduced-motion");
  });
});
