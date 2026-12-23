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
      "dark-media-exact/v1/pages/ar/index.html":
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
      "dark-media-exact/v1/pages/ar/index.html":
        '<html><head></head><body><a class="brand"><svg class="brand__mark"><use href="/assets/img/logo.svg?v=toj8a2#m"/></svg><span class="brand__name">DARK MEDIA</span><span class="brand__sub">للإبداع الرقمي</span></a></body></html>',
    });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = await res?.text();
    expect(html).toContain("TRIO VIBE");
    expect(html).not.toContain("you imagine, we creat");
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
      "dark-media-exact/v1/pages/ar/index.html":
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
      "dark-media-exact/v1/pages/ar/contact/index.html":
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
      "dark-media-exact/v1/pages/ar/index.html":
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
    expect(html).toContain("/assets/js/fx.js?v=trio-bg-spiral-20261223");
    // macOS traffic-light dot in browser-chrome mock stays intentional.
    expect(html).toContain("#28c840");
    expect(html).not.toMatch(/#28e98c|#0fa863|#9dffcf|40,233,140/i);
  });

  it("removes all branch/office presence", async () => {
    const env = envWith({
      "dark-media-exact/v1/pages/index.html":
        '<html><head><meta name="description" content="Talk to us. Three branches in Cairo."><style>.branch-grid{display:grid}.branch{color:red}h3,.branch__t{font-weight:800}.ftr__branches a{display:flex}</style><script type="application/ld+json">{"address":{"@type":"PostalAddress","streetAddress":"Abbas El-Akkad Street"},"location":[{"@id":"https://preview.example/branches/nasr-city/#branch"}],"subOrganization":[{"@id":"https://preview.example/branches/nasr-city/#branch"}],"sameAs":["https://www.google.com/maps?cid=123","https://www.instagram.com/triio_vibe/"]}</script></head><body><dl><div class="stat" data-reveal style="--d:2"><dt>branches across Cairo</dt><dd>3</dd></div></dl><details><summary><span>Where are your offices?</span></summary><div><p>We have three branches in Cairo: Abbas El-Akkad Street in Nasr City, 29 El-Zeiny Street in Hadayek El-Kobba, and Emarat Qureish in Nasr City. Each branch page shows its address, map and opening hours. Customer service answers the phone.</p></div></details><section class="sec"><div class="wrap"><div class="sh " data-reveal><h2 class="sh__t">Three branches in Cairo.</h2></div><div class="branch-grid"><article class="branch"><a href="/branches/nasr-city/">Nasr City</a></article></div></div></section><select><option value="video_call">Video call</option><option value="office">Visit a branch</option></select><p>Office hours</p><footer><div class="ftr__col ftr__col--wide"><h2 class="ftr__h">Branches</h2><ul class="ftr__branches"><li><a href="/branches/nasr-city/">Nasr City</a></li></ul></div></footer></body></html>',
      "dark-media-exact/v1/files/sitemap.xml":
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

  it("About mafia scene consistent with site, original layout preserved", async () => {
    const page =
      '<html lang="ar"><head><link rel="stylesheet" href="/assets/css/site.css?v=old"></head><body><section class="phero"><p class="phero__l">lead</p><div class="orion hsky bhole" data-bhole data-l1="أفق الحدث" data-l2="قرص التراكم"><canvas class="bhole__c"></canvas><svg class="bhole__fb"><ellipse/></svg><p class="orion__cap">ثقب أسود</p></div><p>كوكبة الجبار</p><script src="/assets/js/fx.js?v=old"></script></body></html>';
    const env = envWith({
      "dark-media-exact/v1/pages/ar/about/index.html": page,
      "dark-media-exact/v1/pages/about/index.html": page,
      "dark-media-exact/v1/pages/ar/services/index.html": page,
      "dark-media-exact/v1/files/assets/js/fx.js":
        "function nebula() {\n      var galaxy = 1; return galaxy;\n    }\n    function size() {} function spark(x, y, s, a, green) {\n      return s;\n    }\n    function draw(t) {} var meteors = [], nextMeteor = 0, stars = []; c.className = 'sky'; (function bhole() { var pal = []; })();",
      "dark-media-exact/v1/files/assets/css/site.css": ".orion__cap{color:transparent;-webkit-text-stroke:2px #ffffff}.proc__roll{-webkit-text-stroke:1.4px rgba(226,238,232,.82)}.hl:nth-child(4)>span{text-shadow:-2px 0 0 rgba(255,255,255,.92),2px 0 0 rgba(255,255,255,.92),0 -2px 0 rgba(255,255,255,.92),0 2px 0 rgba(255,255,255,.92)}.solid{color:#ffffff}.bhole__c{display:block}",
    });
    for (const path of ["/ar/about/", "/about/"]) {
      const res = await darkMediaMigrationFetch(new Request(`https://preview.example${path}`), env);
      expect(res?.status).toBe(200);
      const html = (await res?.text()) ?? "";
      // Checkpoint state: original scene, fonts/background/layout untouched
      // by the mafia/about-clean layers.
      expect(html).toContain("mafia-scene");
      expect(html).not.toContain('class="bhole__c"');
      expect(html).not.toContain('class="bhole__fb"');
      expect(html).not.toContain("ثقب أسود");
      expect(html).toContain("data-trio-about-clean");
      expect(html).toContain("data-trio-mafia-animation");
      expect(html).not.toContain("Cairo,Inter");
      // Original scene position/layout untouched; transparent drawing.
      expect(html).not.toContain(".bhole:has(.mafia-scene)");
      expect(html).toContain(".mafia-scene{position:relative;width:100%;aspect-ratio:5/4;overflow:visible;pointer-events:none;background:transparent}");
      expect(html).toContain("/assets/js/fx.js?v=trio-bg-spiral-20261223");
      expect(html).toContain("/assets/css/site.css?v=trio-outline-orange-v2-20261222");
    }
    // Other preview pages keep every later change.
    const svc = await darkMediaMigrationFetch(new Request("https://preview.example/ar/services/"), env);
    const svcHtml = (await svc?.text()) ?? "";
    expect(svcHtml).toContain("data-trio-mafia-animation");
    expect(svcHtml).toContain("data-trio-bg-spiral");
    expect(svcHtml).toContain("trio-bg");
    expect(svcHtml).toContain("pointermove");
    expect(svcHtml).toContain("scrollGlow");
    expect(svcHtml).toContain("spiralPath");
    expect(svcHtml).toContain("data-trio-bg-spiral");
    expect(svcHtml).toContain("/assets/js/fx.js?v=trio-bg-spiral-20261223");
    expect(svcHtml).not.toContain("ثقب أسود");
    // Shared assets: checkpoint variants for About, mafia variants elsewhere.
    const fxCheckpoint = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/js/fx.js?v=old"), env);
    const jsCheckpoint = (await fxCheckpoint?.text()) ?? "";
    expect(jsCheckpoint).toContain("function nebula()");
    expect(jsCheckpoint).not.toContain("Cigar-smoke layer");
    expect(jsCheckpoint).not.toContain("function bhole()");
    const fxMafia = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/js/fx.js?v=trio-bg-spiral-20261223"), env);
    const jsMafia = (await fxMafia?.text()) ?? "";
    expect(jsMafia).toContain("function nebula()");
    expect(jsMafia).not.toContain("Cigar-smoke layer");
    expect(jsMafia).not.toContain("function bhole()");
    const cssCheckpoint = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/css/site.css?v=old2"), env);
    const cssCheckpointText = (await cssCheckpoint?.text()) ?? "";
    expect(cssCheckpointText).toContain(".tmap__cap");
    // Outline stroke orange only; solid white text unchanged.
    expect(cssCheckpointText).toContain("-webkit-text-stroke:2px #f17f21");
    expect(cssCheckpointText).toContain(".solid{color:#ffffff}");
    expect(cssCheckpointText).toContain("-webkit-text-stroke:1.4px #f17f21");
    expect(cssCheckpointText).toContain("text-shadow:-2px 0 0 rgba(241,127,33,.92)");
    expect(cssCheckpointText).not.toContain("rgba(255,255,255,.92)");
    const cssMafia = await darkMediaMigrationFetch(
      new Request("https://preview.example/assets/css/site.css?v=old"), env);
    const cssMafiaText = (await cssMafia?.text()) ?? "";
    expect(cssMafiaText).toContain(".tmap__cap");
    expect(cssMafiaText).toContain("-webkit-text-stroke:2px #f17f21");
    expect(cssMafiaText).toContain(".solid{color:#ffffff}");
    expect(svcHtml).toContain("/assets/css/site.css?v=trio-outline-orange-v2-20261222");
  });

  it("replaces star-name scene labels with mafia planning labels", async () => {
    const scene =
      '<div class="orion hsky hsky--pleiades"><svg viewBox="0 0 440 400"><path class="orion__l" d="M62 263L185 244"/><g class="orion__s"><circle class="orion__dot" cx="185" cy="244" r="2"/><text class="hsky__n" x="185" y="272">Alcyone</text></g><g class="orion__s"><circle class="orion__dot" cx="304" cy="161" r="1"/><text class="hsky__n" x="304" y="143">Maia</text></g></svg><p class="orion__cap">CAPTION</p></div>';
    const env = envWith({
      "dark-media-exact/v1/pages/ar/portfolio/index.html":
        `<html lang="ar"><head></head><body>${scene.replace("CAPTION", "الثريا")}</body></html>`,
      "dark-media-exact/v1/pages/portfolio/index.html":
        `<html lang="en"><head></head><body>${scene.replace("CAPTION", "The Pleiades")}</body></html>`,
      "dark-media-exact/v1/pages/ar/blog/index.html":
        '<html lang="ar"><head></head><body><p class="orion__cap">ذات الكرسي</p><text class="hsky__n">الكف</text><text class="hsky__n">الصدر</text></body></html>',
      "dark-media-exact/v1/pages/faq/index.html":
        '<html lang="en"><head></head><body><p class="orion__cap">The Big Dipper</p><text class="hsky__n">Dubhe</text><text class="hsky__n">Mizar</text><text class="hsky__n">Alkaid</text></body></html>',
      "dark-media-exact/v1/pages/contact/index.html":
        '<html lang="en"><head></head><body><text class="hsky__n">Kochab</text></body></html>',
    });
    const ar = await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/portfolio/"), env))?.text() ?? "";
    expect(ar).toContain("قلب العملية");
    expect(ar).toContain("التوسع");
    expect(ar).toContain("سجل العمليات");
    expect(ar).not.toMatch(/Alcyone|Maia|الثريا|pleiades|orion|hsky/i);
    const en = await (await darkMediaMigrationFetch(new Request("https://preview.example/portfolio/"), env))?.text() ?? "";
    expect(en).toContain("Heart of the operation");
    expect(en).toContain("Expansion");
    expect(en).toContain("Operations record");
    expect(en).not.toMatch(/Alcyone|Maia|Pleiades|orion|hsky/i);
    const blog = await (await darkMediaMigrationFetch(new Request("https://preview.example/ar/blog/"), env))?.text() ?? "";
    expect(blog).toContain("غرفة التخطيط");
    expect(blog).toContain("الفكرة");
    expect(blog).toContain("التحليل");
    const faq = await (await darkMediaMigrationFetch(new Request("https://preview.example/faq/"), env))?.text() ?? "";
    expect(faq).toContain("Questions map");
    expect(faq).toContain("The question");
    expect(faq).toContain("The answer");
    expect(faq).toContain("The decision");
    const contact = await (await darkMediaMigrationFetch(new Request("https://preview.example/contact/"), env))?.text() ?? "";
    expect(contact).toContain("Contact line");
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
    const env = envWith({ "dark-media-exact/v1/pages/ar/index.html": page });
    const res = await darkMediaMigrationFetch(new Request("https://preview.example/ar/"), env);
    const html = (await res?.text()) ?? "";
    expect(html).not.toContain("%D8%AF%D8%A7%D8%B1%D9%83");
    expect(html).toContain("دلوقتي تقدر تشوفهم بنفسك.");
    expect(html).toContain("<bdi>ChatGPT</bdi>");
    expect(html).toContain("<bdi>#Respect</bdi>");
    expect(html).toContain("12 إلى 2027 أما أو");
    expect(html).toContain("data-trio-audit-fixes");
    expect(html).toContain(".trio-bg,.sky{z-index:-2!important;opacity:.42}");
    const sw = await darkMediaMigrationFetch(new Request("https://preview.example/sw.js"), envWith({}));
    expect(sw?.status).toBe(200);
  });
});
