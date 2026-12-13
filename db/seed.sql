-- Trio Vibe complete bilingual seed. Run after all schema migrations.

-- 01-settings.sql
insert into public.site_settings (key,value) values
('brand','{"name_en": "Trio Vibe", "name_ar": "Trio Vibe", "tagline_en": "You imagine. We create.", "tagline_ar": "أنت تتخيّل. نحن نصنع.", "logo_path": "originals/brand/triovibe-logo-transparent.png", "og_path": "originals/brand/trio-vibe-og.png", "colors": {"background": "oklch(14.5% .008 45)", "card": "oklch(18.5% .011 45)", "foreground": "oklch(96.8% .004 60)", "orange": "oklch(72.3% .181 48.5)", "orange_soft": "oklch(81.2% .135 62)", "orange_deep": "oklch(58.6% .171 39)"}}'::jsonb),
('contact','{"phone": "+201094262726", "phone_display": "+20 109 426 2726", "whatsapp": "+201094262726", "email": "triiovibe@gmail.com", "instagram_handle": "@triio_vibe", "instagram_url": "https://www.instagram.com/triio_vibe", "markets_en": ["Egypt", "Saudi Arabia", "UAE"], "markets_ar": ["مصر", "السعودية", "الإمارات"], "notification_webhook": ""}'::jsonb),
('seo','{"site_url": "", "title_en": "Trio Vibe — Creative & Growth Agency", "title_ar": "وكالة تسويق وتصميم في مصر والسعودية — Trio Vibe", "description_en": "Trio Vibe builds brand identities, content systems and performance campaigns for brands in Egypt, Saudi Arabia and the UAE.", "description_ar": "Trio Vibe تبني الهويات وأنظمة المحتوى وحملات الأداء للعلامات في مصر والسعودية والإمارات."}'::jsonb),
('analytics','{"ga4_id": "", "meta_pixel_id": ""}'::jsonb) on conflict (key) do update set value=excluded.value;

-- 02-sections.sql
insert into public.sections (key,sort_order,eyebrow_en,eyebrow_ar,headline_en,headline_ar,sub_en,sub_ar,body_en,body_ar) values
('hero',1,'Creative & Growth Agency','وكالة الإبداع والنمو','You imagine. We create.','أنت تتخيّل. نحن نصنع.','Identity, content and campaigns for brands in Egypt, Saudi Arabia and the UAE.','هوية ومحتوى وحملات لعلامات في مصر والسعودية والإمارات.','Brand identity · Content systems · Performance campaigns|Egypt · Saudi Arabia · UAE','هوية بصرية · أنظمة محتوى · حملات أداء|مصر · السعودية · الإمارات'),
('proof',2,'01 — Performance proof','01 — دليل الأداء','Numbers with names behind them.','أرقام لها أسماء وحالات.','Documented campaign results.','نتائج حملات موثقة.','',''),
('work',3,'02 — Selected work','02 — أعمال مختارة','Selected work.','أعمال مختارة.','Four documented cases and two portfolio pieces.','أربع حالات موثقة وعملان من الأرشيف.','',''),
('creative',4,'03 — Creative wall','03 — الحائط الإبداعي','Feed systems, built as a set.','أنظمة فيد تُبنى كمجموعة.','A cross-section of social design produced for clinics, agencies and retail brands.','مختارات من تصاميم السوشيال للعيادات والوكالات وعلامات التجزئة.','',''),
('capabilities',5,'04 — Capabilities','04 — القدرات','What we do.','ماذا نقدم؟','Identity, content and performance, run as one system.','هوية ومحتوى وأداء، تُدار كنظام واحد.','',''),
('distribution',6,'05 — Distribution','05 — التوزيع','Where the work goes live.','أين يظهر العمل.','Creative is only half of it. These are the channels we produce for and buy on.','الإبداع نصف المعادلة. هذه هي القنوات التي ننتج لها ونشتري عليها.','',''),
('positioning',7,'06 — Positioning','06 — تموضعنا','We don''t just create. We analyze, build, and grow.','لا نصنع فقط. نحلل ونبني وننمو.','','','Most brands don''t fail because they''re weak — they fail because no one analyzed them properly before starting to build. Trio Vibe isn''t a service vendor. We''re a strategic partner. We start by auditing your brand: what''s working, what''s holding you back, and what needs to change before we touch a single deliverable. Whether your brand is a blank page or an existing business that needs restructuring, the process starts the same way — analysis first, execution second. Three specialists, one direction. Trio Vibe combines visual identity, branding strategy, performance advertising and content to help brands build stronger identities and campaigns that perform. We don''t measure success by output. We measure it by growth you can track.','أغلب العلامات لا تفشل لأنها ضعيفة، بل لأن أحدًا لم يحللها جيدًا قبل البدء. Trio Vibe ليست مورّد خدمات، بل شريك استراتيجي. نبدأ بتدقيق علامتك: ما الذي يعمل، وما الذي يعوقك، وما الذي يجب تغييره قبل لمس أي مخرج. سواء كانت علامتك صفحة بيضاء أو شركة قائمة تحتاج إعادة هيكلة، تبدأ العملية بالطريقة نفسها — التحليل أولًا، ثم التنفيذ. ثلاثة متخصصين، اتجاه واحد. تجمع Trio Vibe الهوية البصرية واستراتيجية العلامة وإعلانات الأداء والمحتوى لبناء هويات أقوى وحملات تحقق الأداء. لا نقيس النجاح بحجم المخرجات، بل بالنمو الذي يمكنك تتبعه.'),
('process',8,'07 — How we work','07 — كيف نعمل','Analysis first. Then execution.','التحليل أولًا، ثم التنفيذ.','Five steps, sized to your project.','خمس خطوات، بحجم يناسب مشروعك.','',''),
('team',9,'08 — The Trio','08 — الثلاثي','Meet the Trio.','تعرّف على الثلاثي.','Three founders. You deal with us directly.','ثلاثة مؤسسين، وتتعامل معنا مباشرة.','',''),
('ecosystem',10,'09 — Ecosystem','09 — المنظومة','The stack behind the output.','الأدوات خلف كل مخرج.','Production, distribution and measurement tools we work in every day.','أدوات الإنتاج والتوزيع والقياس التي نعمل بها كل يوم.','',''),
('downloads',11,'Content plan','خطة المحتوى','The content plan.','خطة المحتوى.','Download the Trio Vibe content plan — the same system we build for our clients, in Arabic or English.','حمّل خطة محتوى Trio Vibe — النظام نفسه الذي نبنيه لعملائنا، بالعربية أو الإنجليزية.','',''),
('insights',12,'10 — Insights','10 — الرؤى','Latest thinking.','أحدث الأفكار.','Marketing news, new tools and practical e-marketing guidance.','أخبار التسويق والأدوات الجديدة وإرشادات عملية في التسويق الإلكتروني.','',''),
('contact',13,'Let''s build','لنبدأ البناء','Tell us about your project.','أخبرنا عن مشروعك.','We reply within one business day.','نرد خلال يوم عمل واحد.','','') on conflict (key) do update set sort_order=excluded.sort_order,eyebrow_en=excluded.eyebrow_en,eyebrow_ar=excluded.eyebrow_ar,headline_en=excluded.headline_en,headline_ar=excluded.headline_ar,sub_en=excluded.sub_en,sub_ar=excluded.sub_ar,body_en=excluded.body_en,body_ar=excluded.body_ar;

-- 03-stats.sql
insert into public.stats (value,prefix,suffix,label_en,label_ar,note_en,note_ar,sort_order) values
(4,'+','','Years of experience','سنة خبرة','','',1),
(121,'+','','Campaigns we''ve run','حملة نفّذناها','','',2),
(95,'+','','Clients served','عميل عملنا معه','','',3),
(120,'+$','K','Ad spend','إنفاق إعلاني','','',4) on conflict (id) do nothing;
create unique index if not exists stats_sort_unique on public.stats(sort_order);
-- 04-media-manifest.sql
insert into public.media (storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order) values
('originals/shared/trio-vibe-portfolio-cover-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-portfolio-cover-1400-480.webp", "avif": "optimized/shared/trio-vibe-portfolio-cover-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-portfolio-cover-1400-800.webp", "avif": "optimized/shared/trio-vibe-portfolio-cover-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-portfolio-cover-1400-1200.webp", "avif": "optimized/shared/trio-vibe-portfolio-cover-1400-1200.avif"}}'::jsonb,'Trio Vibe portfolio cover with the studio wordmark on a dark orange backdrop','غلاف أعمال Trio Vibe بشعار الاستوديو على خلفية برتقالية داكنة',1400,990,'hero',1),
('originals/shared/trio-vibe-ad-statistics-review-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-ad-statistics-review-800-480.webp", "avif": "optimized/shared/trio-vibe-ad-statistics-review-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-ad-statistics-review-800-800.webp", "avif": "optimized/shared/trio-vibe-ad-statistics-review-800-800.avif"}}'::jsonb,'Reflection Point campaign creative by Trio Vibe','محتوى إعلاني حملة Reflection Point من Trio Vibe',800,800,'case',2),
('originals/shared/trio-vibe-social-pure-cosmetics-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-pure-cosmetics-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-pure-cosmetics-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-pure-cosmetics-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-pure-cosmetics-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-pure-cosmetics-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-pure-cosmetics-1400-1200.avif"}}'::jsonb,'Pure Cosmetics social and campaign creative by Trio Vibe','تصاميم Pure Cosmetics للمحتوى والحملات من Trio Vibe',1400,990,'shared',3),
('originals/shared/trio-vibe-social-comfort-serve-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-comfort-serve-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-comfort-serve-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-comfort-serve-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-comfort-serve-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-comfort-serve-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-comfort-serve-1400-1200.avif"}}'::jsonb,'Comfort Serve campaign design set by Trio Vibe','مجموعة تصاميم Comfort Serve من Trio Vibe',1400,990,'shared',4),
('originals/shared/trio-vibe-ad-live-session-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-ad-live-session-800-480.webp", "avif": "optimized/shared/trio-vibe-ad-live-session-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-ad-live-session-800-800.webp", "avif": "optimized/shared/trio-vibe-ad-live-session-800-800.avif"}}'::jsonb,'Khadija campaign creative by Trio Vibe','محتوى إعلاني حملة خديجة من Trio Vibe',800,800,'case',5),
('originals/shared/trio-vibe-brand-logo-wall-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-brand-logo-wall-1400-480.webp", "avif": "optimized/shared/trio-vibe-brand-logo-wall-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-brand-logo-wall-1400-800.webp", "avif": "optimized/shared/trio-vibe-brand-logo-wall-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-brand-logo-wall-1400-1200.webp", "avif": "optimized/shared/trio-vibe-brand-logo-wall-1400-1200.avif"}}'::jsonb,'Brand Marks identity selection by Trio Vibe','مجموعة علامات Brand Marks من Trio Vibe',1400,990,'portfolio',6),
('originals/shared/trio-vibe-divider-logo-designs-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-divider-logo-designs-1400-480.webp", "avif": "optimized/shared/trio-vibe-divider-logo-designs-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-divider-logo-designs-1400-800.webp", "avif": "optimized/shared/trio-vibe-divider-logo-designs-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-divider-logo-designs-1400-1200.webp", "avif": "optimized/shared/trio-vibe-divider-logo-designs-1400-1200.avif"}}'::jsonb,'Logo Design Suite identity system by Trio Vibe','نظام هوية Logo Design Suite من Trio Vibe',1400,990,'portfolio',7),
('originals/shared/trio-vibe-social-dr-enjy-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-dr-enjy-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-dr-enjy-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-dr-enjy-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-dr-enjy-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-dr-enjy-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-dr-enjy-clinic-1400-1200.avif"}}'::jsonb,'Dr Enjy Clinic by Trio Vibe','Dr Enjy Clinic من إنتاج Trio Vibe',1400,990,'portfolio',8),
('originals/shared/trio-vibe-social-derma-glow-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-derma-glow-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-derma-glow-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-derma-glow-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-derma-glow-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-derma-glow-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-derma-glow-clinic-1400-1200.avif"}}'::jsonb,'Derma Glow Clinic by Trio Vibe','Derma Glow Clinic من إنتاج Trio Vibe',1400,990,'portfolio',9),
('originals/shared/trio-vibe-social-la-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-la-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-la-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-la-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-la-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-la-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-la-clinic-1400-1200.avif"}}'::jsonb,'LA Clinic by Trio Vibe','LA Clinic من إنتاج Trio Vibe',1400,990,'portfolio',10),
('originals/shared/trio-vibe-social-vie-la-bella-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-vie-la-bella-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-vie-la-bella-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-vie-la-bella-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-vie-la-bella-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-vie-la-bella-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-vie-la-bella-clinic-1400-1200.avif"}}'::jsonb,'Vie La Bella Clinic by Trio Vibe','Vie La Bella Clinic من إنتاج Trio Vibe',1400,990,'portfolio',11),
('originals/shared/trio-vibe-social-divine-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-divine-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-divine-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-divine-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-divine-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-divine-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-divine-clinic-1400-1200.avif"}}'::jsonb,'Divine Clinic by Trio Vibe','Divine Clinic من إنتاج Trio Vibe',1400,990,'portfolio',12),
('originals/shared/trio-vibe-social-ava-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-ava-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-ava-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-ava-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-ava-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-ava-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-ava-clinic-1400-1200.avif"}}'::jsonb,'Ava Clinic by Trio Vibe','Ava Clinic من إنتاج Trio Vibe',1400,990,'portfolio',13),
('originals/shared/trio-vibe-social-dr-nader-momtaz-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-dr-nader-momtaz-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-dr-nader-momtaz-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-dr-nader-momtaz-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-dr-nader-momtaz-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-dr-nader-momtaz-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-dr-nader-momtaz-1400-1200.avif"}}'::jsonb,'Dr Nader Momtaz by Trio Vibe','Dr Nader Momtaz من إنتاج Trio Vibe',1400,990,'portfolio',14),
('originals/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-dr-ahmed-behery-clinic-1400-1200.avif"}}'::jsonb,'Dr Ahmed Behery Clinic by Trio Vibe','Dr Ahmed Behery Clinic من إنتاج Trio Vibe',1400,990,'portfolio',15),
('originals/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-dr-ahmed-gamal-clinic-1400-1200.avif"}}'::jsonb,'Dr Ahmed Gamal Clinic by Trio Vibe','Dr Ahmed Gamal Clinic من إنتاج Trio Vibe',1400,990,'portfolio',16),
('originals/shared/trio-vibe-social-weboost-agency-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-weboost-agency-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-weboost-agency-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-weboost-agency-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-weboost-agency-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-weboost-agency-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-weboost-agency-1400-1200.avif"}}'::jsonb,'Weboost Agency by Trio Vibe','Weboost Agency من إنتاج Trio Vibe',1400,990,'portfolio',17),
('originals/shared/trio-vibe-social-osg-group-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-osg-group-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-osg-group-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-osg-group-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-osg-group-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-osg-group-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-osg-group-1400-1200.avif"}}'::jsonb,'OSG Group by Trio Vibe','OSG Group من إنتاج Trio Vibe',1400,990,'portfolio',18),
('originals/shared/trio-vibe-social-baqyat-foundation-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-baqyat-foundation-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-baqyat-foundation-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-baqyat-foundation-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-baqyat-foundation-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-baqyat-foundation-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-baqyat-foundation-1400-1200.avif"}}'::jsonb,'Baqyat Foundation by Trio Vibe','Baqyat Foundation من إنتاج Trio Vibe',1400,990,'portfolio',19),
('originals/shared/trio-vibe-social-weboost-rosel-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-social-weboost-rosel-1400-480.webp", "avif": "optimized/shared/trio-vibe-social-weboost-rosel-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-social-weboost-rosel-1400-800.webp", "avif": "optimized/shared/trio-vibe-social-weboost-rosel-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-social-weboost-rosel-1400-1200.webp", "avif": "optimized/shared/trio-vibe-social-weboost-rosel-1400-1200.avif"}}'::jsonb,'Rosél beauty feed system by Trio Vibe','نظام فيد Rosél للتجميل من Trio Vibe',1400,990,'portfolio',20),
('originals/shared/trio-vibe-video-sports-podcast-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-video-sports-podcast-800-480.webp", "avif": "optimized/shared/trio-vibe-video-sports-podcast-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-video-sports-podcast-800-800.webp", "avif": "optimized/shared/trio-vibe-video-sports-podcast-800-800.avif"}}'::jsonb,'Sports Podcast by Trio Vibe','Sports Podcast من إنتاج Trio Vibe',800,450,'portfolio',21),
('originals/shared/trio-vibe-video-history-series-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-video-history-series-800-480.webp", "avif": "optimized/shared/trio-vibe-video-history-series-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-video-history-series-800-800.webp", "avif": "optimized/shared/trio-vibe-video-history-series-800-800.avif"}}'::jsonb,'History Series by Trio Vibe','History Series من إنتاج Trio Vibe',800,450,'portfolio',22),
('originals/shared/trio-vibe-video-statistics-lesson-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-video-statistics-lesson-800-480.webp", "avif": "optimized/shared/trio-vibe-video-statistics-lesson-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-video-statistics-lesson-800-800.webp", "avif": "optimized/shared/trio-vibe-video-statistics-lesson-800-800.avif"}}'::jsonb,'Statistics Lesson by Trio Vibe','Statistics Lesson من إنتاج Trio Vibe',800,450,'portfolio',23),
('originals/shared/trio-vibe-video-secondary-school-campaign-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-video-secondary-school-campaign-800-480.webp", "avif": "optimized/shared/trio-vibe-video-secondary-school-campaign-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-video-secondary-school-campaign-800-800.webp", "avif": "optimized/shared/trio-vibe-video-secondary-school-campaign-800-800.avif"}}'::jsonb,'Secondary School Campaign by Trio Vibe','Secondary School Campaign من إنتاج Trio Vibe',800,450,'portfolio',24),
('originals/shared/trio-vibe-video-new-star-workshop-800.webp','{"480": {"webp": "optimized/shared/trio-vibe-video-new-star-workshop-800-480.webp", "avif": "optimized/shared/trio-vibe-video-new-star-workshop-800-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-video-new-star-workshop-800-800.webp", "avif": "optimized/shared/trio-vibe-video-new-star-workshop-800-800.avif"}}'::jsonb,'New Star Workshop by Trio Vibe','New Star Workshop من إنتاج Trio Vibe',800,450,'portfolio',25),
('originals/shared/trio-vibe-capabilities-overview-1400.webp','{"480": {"webp": "optimized/shared/trio-vibe-capabilities-overview-1400-480.webp", "avif": "optimized/shared/trio-vibe-capabilities-overview-1400-480.avif"}, "800": {"webp": "optimized/shared/trio-vibe-capabilities-overview-1400-800.webp", "avif": "optimized/shared/trio-vibe-capabilities-overview-1400-800.avif"}, "1200": {"webp": "optimized/shared/trio-vibe-capabilities-overview-1400-1200.webp", "avif": "optimized/shared/trio-vibe-capabilities-overview-1400-1200.avif"}}'::jsonb,'Trio Vibe capabilities overview','نظرة عامة على قدرات Trio Vibe',1400,990,'positioning',26),
('originals/shared/trio-vibe-founder-momen-tarek-640.webp','{"480": {"webp": "optimized/shared/trio-vibe-founder-momen-tarek-640-480.webp", "avif": "optimized/shared/trio-vibe-founder-momen-tarek-640-480.avif"}}'::jsonb,'Momen Tarek, Founder of Trio Vibe','مومن طارق، مؤسس Trio Vibe',640,640,'founder',27),
('originals/shared/trio-vibe-founder-abdelrahman-osman-640.webp','{"480": {"webp": "optimized/shared/trio-vibe-founder-abdelrahman-osman-640-480.webp", "avif": "optimized/shared/trio-vibe-founder-abdelrahman-osman-640-480.avif"}}'::jsonb,'Abdelrahman Osman, Founder of Trio Vibe','عبدالرحمن عثمان، مؤسس Trio Vibe',640,640,'founder',28),
('originals/shared/trio-vibe-founder-mahmoud-abdullah-640.webp','{"480": {"webp": "optimized/shared/trio-vibe-founder-mahmoud-abdullah-640-480.webp", "avif": "optimized/shared/trio-vibe-founder-mahmoud-abdullah-640-480.avif"}}'::jsonb,'Mahmoud Abdullah, Founder of Trio Vibe','محمود عبدالله، مؤسس Trio Vibe',640,640,'founder',29) on conflict (storage_path) do update set optimized_paths=excluded.optimized_paths,alt_en=excluded.alt_en,alt_ar=excluded.alt_ar,width=excluded.width,height=excluded.height,section=excluded.section,sort_order=excluded.sort_order;

-- 05-media-brand.sql
insert into public.media (storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order) values
('originals/brand/triovibe-logo-transparent.png','{}'::jsonb,'Trio Vibe logo','شعار Trio Vibe',987,293,'brand',1),
('originals/brand/trio-vibe-og.png','{}'::jsonb,'Trio Vibe — You imagine. We create.','Trio Vibe — أنت تتخيّل. نحن نصنع.',1200,630,'social',2) on conflict (storage_path) do update set optimized_paths=excluded.optimized_paths,alt_en=excluded.alt_en,alt_ar=excluded.alt_ar,width=excluded.width,height=excluded.height,section=excluded.section,sort_order=excluded.sort_order;

-- 06-sectors.sql
insert into public.sectors (slug,name_en,name_ar,intro_en,intro_ar,seo_title_en,seo_title_ar,seo_description_en,seo_description_ar,sort_order) values
('construction','Construction','إنشاءات ومقاولات','A construction client is trusting you with a large, risky decision. We turn finished projects into inspectable proof, with location, scope and craft details, so suitable clients can shortlist you and ask for a quote with confidence.','عميل المقاولات يسلّمك قرارًا كبيرًا ومحفوفًا بالمخاطر. نحوّل المشروعات المنفذة إلى دليل يمكن فحصه بالموقع والنطاق وتفاصيل الحرفة، ليضعك العميل المناسب في قائمته ويطلب عرض سعر بثقة.','Construction Work — Trio Vibe','أعمال المقاولات والإنشاءات — Trio Vibe','A construction client is trusting you with a large, risky decision. We turn finished projects into inspectable proof, with location, scope and craft details, so suitable clients can shortlist you and ask for a quote with confidence.','عميل المقاولات يسلّمك قرارًا كبيرًا ومحفوفًا بالمخاطر. نحوّل المشروعات المنفذة إلى دليل يمكن فحصه بالموقع والنطاق وتفاصيل الحرفة، ليضعك العميل المناسب في قائمته ويطلب عرض سعر بثقة.',1),
('beauty-aesthetics','Beauty & Aesthetics','التجميل','Beauty clients book when they trust the result, the practitioner and the place. We show realistic outcomes, explain who each service suits, and make price and booking clear, then keep clients returning with aftercare and timely reminders.','عميلة التجميل تحجز حين تثق في النتيجة والمختص والمكان. نعرض نتائج واقعية، ونوضح لمن تناسب كل خدمة، ونجعل السعر والحجز واضحين، ثم نحافظ على عودتها بالعناية اللاحقة والتذكير في وقته.','Beauty & Aesthetics Work — Trio Vibe','أعمال التجميل — Trio Vibe','Beauty clients book when they trust the result, the practitioner and the place. We show realistic outcomes, explain who each service suits, and make price and booking clear, then keep clients returning with aftercare and timely reminders.','عميلة التجميل تحجز حين تثق في النتيجة والمختص والمكان. نعرض نتائج واقعية، ونوضح لمن تناسب كل خدمة، ونجعل السعر والحجز واضحين، ثم نحافظ على عودتها بالعناية اللاحقة والتذكير في وقته.',2),
('medical-clinics','Medical & Clinics','العيادات والرعاية الصحية','Patients choose a clinic they understand. We explain the doctor, the procedure, the visit and the price logic in plain language, with accuracy checks and no medical promises, so the right patient can book without guessing.','المريض يختار العيادة التي يفهمها. نشرح الطبيب والإجراء والزيارة ومنطق السعر بلغة بسيطة، مع مراجعة للدقة ودون وعود طبية، ليحجز المريض المناسب من غير تخمين.','Medical & Clinics Work — Trio Vibe','أعمال العيادات والرعاية الصحية — Trio Vibe','Patients choose a clinic they understand. We explain the doctor, the procedure, the visit and the price logic in plain language, with accuracy checks and no medical promises, so the right patient can book without guessing.','المريض يختار العيادة التي يفهمها. نشرح الطبيب والإجراء والزيارة ومنطق السعر بلغة بسيطة، مع مراجعة للدقة ودون وعود طبية، ليحجز المريض المناسب من غير تخمين.',3),
('products-ecommerce','Products & E-commerce','المنتجات والتجارة الإلكترونية','A product post has seconds to earn the order. We build the offer, proof, price and delivery answers into the creative, test angles against cost per order and margin, and bring back visitors who looked but did not buy.','منشور المنتج أمامه ثوانٍ ليكسب الطلب. نضع العرض والدليل والسعر وإجابات التوصيل داخل المحتوى الإعلاني، ونختبر الزوايا بتكلفة الطلب والهامش، ونعيد من شاهد ولم يشترِ.','Products & E-commerce Work — Trio Vibe','أعمال المنتجات والتجارة الإلكترونية — Trio Vibe','A product post has seconds to earn the order. We build the offer, proof, price and delivery answers into the creative, test angles against cost per order and margin, and bring back visitors who looked but did not buy.','منشور المنتج أمامه ثوانٍ ليكسب الطلب. نضع العرض والدليل والسعر وإجابات التوصيل داخل المحتوى الإعلاني، ونختبر الزوايا بتكلفة الطلب والهامش، ونعيد من شاهد ولم يشترِ.',4),
('automotive','Automotive','السيارات','Car buyers research, compare, then move fast when the deal feels safe. We present each model with clear specs, price and availability, honest walkarounds and one easy next step: message, visit or test drive.','مشتري السيارة يبحث ويقارن، ثم يتحرك بسرعة حين يشعر أن الصفقة آمنة. نعرض كل موديل بمواصفات وسعر وتوافر واضح، وجولة صادقة حول السيارة، وخطوة تالية سهلة: رسالة أو زيارة أو تجربة قيادة.','Automotive Work — Trio Vibe','أعمال السيارات — Trio Vibe','Car buyers research, compare, then move fast when the deal feels safe. We present each model with clear specs, price and availability, honest walkarounds and one easy next step: message, visit or test drive.','مشتري السيارة يبحث ويقارن، ثم يتحرك بسرعة حين يشعر أن الصفقة آمنة. نعرض كل موديل بمواصفات وسعر وتوافر واضح، وجولة صادقة حول السيارة، وخطوة تالية سهلة: رسالة أو زيارة أو تجربة قيادة.',5),
('agency-b2b','Agency & B2B','الوكالات وخدمات الأعمال','B2B buyers purchase expertise they can defend internally. We sharpen positioning, present cases and capabilities for decision makers, and qualify enquiries by need and fit, so conversations start with the right companies.','مشتري خدمات الأعمال يشتري خبرة يستطيع الدفاع عنها داخل شركته. نوضح التموضع، ونعرض الحالات والقدرات لصناع القرار، ونؤهل الطلبات حسب الحاجة والملاءمة، لتبدأ المحادثات مع الشركات المناسبة.','Agency & B2B Work — Trio Vibe','أعمال الوكالات وخدمات الأعمال — Trio Vibe','B2B buyers purchase expertise they can defend internally. We sharpen positioning, present cases and capabilities for decision makers, and qualify enquiries by need and fit, so conversations start with the right companies.','مشتري خدمات الأعمال يشتري خبرة يستطيع الدفاع عنها داخل شركته. نوضح التموضع، ونعرض الحالات والقدرات لصناع القرار، ونؤهل الطلبات حسب الحاجة والملاءمة، لتبدأ المحادثات مع الشركات المناسبة.',6),
('business-management','Business & Management','إدارة الأعمال','Training and management clients pay for a change in how they work. We package the outcome, curriculum, speaker proof, dates and price clearly, then guide interested people from useful content to enrolment or a consultation.','عميل التدريب والإدارة يدفع مقابل تغيير في طريقة عمله. نعرض النتيجة والمحتوى ودليل المتحدث والمواعيد والسعر بوضوح، ثم نقود المهتم من محتوى مفيد إلى التسجيل أو الاستشارة.','Business & Management Work — Trio Vibe','أعمال إدارة الأعمال — Trio Vibe','Training and management clients pay for a change in how they work. We package the outcome, curriculum, speaker proof, dates and price clearly, then guide interested people from useful content to enrolment or a consultation.','عميل التدريب والإدارة يدفع مقابل تغيير في طريقة عمله. نعرض النتيجة والمحتوى ودليل المتحدث والمواعيد والسعر بوضوح، ثم نقود المهتم من محتوى مفيد إلى التسجيل أو الاستشارة.',7),
('nonprofit-charity','Non-profit & Charity','الجمعيات الخيرية','Donors give when the need is clear and they trust where the money goes. We explain the cause, the use of funds and the next action with dignity and consent, then report impact so one donation can become regular support.','المتبرع يعطي حين تتضح الحاجة ويثق في وجهة ماله. نشرح القضية واستخدام التبرع والخطوة التالية بكرامة وموافقة، ثم نعرض الأثر ليتحول التبرع الواحد إلى دعم منتظم.','Non-profit & Charity Work — Trio Vibe','أعمال الجمعيات الخيرية — Trio Vibe','Donors give when the need is clear and they trust where the money goes. We explain the cause, the use of funds and the next action with dignity and consent, then report impact so one donation can become regular support.','المتبرع يعطي حين تتضح الحاجة ويثق في وجهة ماله. نشرح القضية واستخدام التبرع والخطوة التالية بكرامة وموافقة، ثم نعرض الأثر ليتحول التبرع الواحد إلى دعم منتظم.',8)
-- 148 Drive images
with source(storage_path,width,height,sector_slug,sort_order) as (values
('originals/business-management/1-04e06566.jpg','1080','1350','business-management','1'),
('originals/business-management/work-e3468641.jpg','1080','1350','business-management','2'),
('originals/business-management/work-763032da.jpg','1080','1350','business-management','3'),
('originals/business-management/work-98b81c0c.jpg','1080','1350','business-management','4'),
('originals/business-management/work-d6f07a8c.jpg','1080','1350','business-management','5'),
('originals/business-management/12-be35766b.jpg','1080','1350','business-management','6'),
('originals/business-management/work-8095eefb.jpg','1080','1350','business-management','7'),
('originals/business-management/work-de3ccdc2.jpg','1080','1350','business-management','8'),
('originals/business-management/work-ace67147.jpg','1080','1350','business-management','9'),
('originals/business-management/1-450e4d2d.jpg','1080','1350','business-management','10'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-39-pm-1-8b56fdbf.jpg','1024','1280','agency-b2b','1'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-40-pm-2-19afafbc.jpg','1024','1280','agency-b2b','2'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-41-pm-3-d1ca590f.jpg','1024','1280','agency-b2b','3'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-42-pm-2-a817aefa.jpg','1024','1280','agency-b2b','4'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-42-pm-3-3fc3ff1f.jpg','1024','1280','agency-b2b','5'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-43-pm-2-4887d275.jpg','1024','1280','agency-b2b','6'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-10-47-43-pm-3-f535377b.jpg','1024','1280','agency-b2b','7'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-11-07-00-pm-1-73cf017f.jpg','1024','1280','agency-b2b','8'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-1-bebe29b1.jpg','1024','1280','agency-b2b','9'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-2-27cf424a.jpg','1024','1280','agency-b2b','10'),
('originals/agency-b2b/whatsapp-image-2026-12-07-at-11-57-39-pm-579e8457.jpg','1024','1280','agency-b2b','11'),
('originals/beauty-aesthetics/ud-hgjvighj-08a109ca.jpg','1080','1350','beauty-aesthetics','1'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-40-pm-1-76da76b6.jpg','1024','1280','beauty-aesthetics','2'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-40-pm-c89e4591.jpg','1024','1280','beauty-aesthetics','3'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-1-761c9e04.jpg','1024','1280','beauty-aesthetics','4'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-2-dd4df1bc.jpg','1024','1280','beauty-aesthetics','5'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-41-pm-972af4b4.jpg','1024','1280','beauty-aesthetics','6'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-42-pm-1-aaa00a8d.jpg','1024','1280','beauty-aesthetics','7'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-42-pm-2a281dc6.jpg','1024','1280','beauty-aesthetics','8'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-43-pm-1-390857a1.jpg','1024','1280','beauty-aesthetics','9'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-43-pm-f9a14aee.jpg','1024','1280','beauty-aesthetics','10'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-47-45-pm-f7e335bf.jpg','1024','1280','beauty-aesthetics','11'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-52-10-pm-e7ca9052.jpg','1024','1280','beauty-aesthetics','12'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-10-52-11-pm-ce5edfd1.jpg','1024','1280','beauty-aesthetics','13'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-06-58-pm-880c1834.jpg','1024','1280','beauty-aesthetics','14'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-06-59-pm-9dfe7354.jpg','1024','1280','beauty-aesthetics','15'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-07-00-pm-45f6ee7c.jpg','1024','1280','beauty-aesthetics','16'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-07-01-pm-1-086770f2.jpg','1024','1280','beauty-aesthetics','17'),
('originals/beauty-aesthetics/whatsapp-image-2026-12-07-at-11-07-01-pm-2-bb160ca1.jpg','1024','1280','beauty-aesthetics','18'),
('originals/beauty-aesthetics/work-fb90900f.jpg','1080','1350','beauty-aesthetics','19'),
('originals/beauty-aesthetics/work-32f6e32a.jpg','1080','1350','beauty-aesthetics','20'),
('originals/beauty-aesthetics/work-e8afc833.jpg','1080','1350','beauty-aesthetics','21'),
('originals/beauty-aesthetics/work-446d1b2c.jpg','1080','1350','beauty-aesthetics','22'),
('originals/beauty-aesthetics/work-3b3c9c6c.jpg','1080','1350','beauty-aesthetics','23'),
('originals/beauty-aesthetics/work-e6aa06df.jpg','1080','1350','beauty-aesthetics','24'),
('originals/beauty-aesthetics/work-68688913.jpg','1080','1350','beauty-aesthetics','25'),
('originals/beauty-aesthetics/work-8f8f4aca.jpg','1080','1350','beauty-aesthetics','26'),
('originals/beauty-aesthetics/work-1d8a43bf.jpg','1080','1350','beauty-aesthetics','27'),
('originals/beauty-aesthetics/2-dbc40b5b.jpg','1080','1350','beauty-aesthetics','28'),
('originals/nonprofit-charity/whatsapp-image-2026-04-16-at-3-41-19-pm-1-3a6957a0.jpg','1280','1600','nonprofit-charity','1'),
('originals/nonprofit-charity/whatsapp-image-2026-04-16-at-3-41-19-pm-cb0a2d86.jpg','1280','1600','nonprofit-charity','2'),
('originals/nonprofit-charity/whatsapp-image-2026-12-07-at-11-07-27-pm-6750ee11.jpg','1080','1350','nonprofit-charity','3'),
('originals/nonprofit-charity/work-16b28756.jpg','1024','1280','nonprofit-charity','4'),
('originals/nonprofit-charity/work-c0fa3872.jpg','1024','1280','nonprofit-charity','5'),
('originals/nonprofit-charity/work-072bb89d.jpg','1024','1280','nonprofit-charity','6'),
('originals/medical-clinics/4-aab6d9ca.jpg','1080','1350','medical-clinics','1'),
('originals/medical-clinics/8-3040724a.jpg','1536','1920','medical-clinics','2'),
('originals/medical-clinics/whatsapp-image-2026-07-18-at-12-05-18-pm-1-17487b28.jpg','1024','1280','medical-clinics','3'),
('originals/medical-clinics/whatsapp-image-2026-07-18-at-12-05-18-pm-71e92fc2.jpg','1024','1280','medical-clinics','4'),
('originals/medical-clinics/whatsapp-image-2026-07-18-at-12-05-19-pm-26c91879.jpg','1024','1280','medical-clinics','5'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-02-pm-90cca3e3.jpg','1024','1280','medical-clinics','6'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-03-pm-12842560.jpg','1024','1280','medical-clinics','7'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-04-pm-0296df1d.jpg','1024','1280','medical-clinics','8'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-05-pm-1-ba228e1d.jpg','1024','1280','medical-clinics','9'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-05-pm-7274e871.jpg','1024','1280','medical-clinics','10'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-06-pm-f54a2342.jpg','1024','1280','medical-clinics','11'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-08-pm-1-66583e35.jpg','1024','1280','medical-clinics','12'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-08-pm-07569cb8.jpg','1024','1280','medical-clinics','13'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-10-52-13-pm-a7bb1ef1.jpg','1024','1280','medical-clinics','14'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-11-07-01-pm-191c81da.jpg','1024','1280','medical-clinics','15'),
('originals/medical-clinics/whatsapp-image-2026-12-07-at-11-07-02-pm-1-289f753a.jpg','1024','1280','medical-clinics','16'),
('originals/medical-clinics/youth1-1-7c32274f.jpg','1536','1920','medical-clinics','17'),
('originals/medical-clinics/youth1-1-61e5b957.jpg','1536','1920','medical-clinics','18'),
('originals/medical-clinics/youth1-3-1-f8fdd197.jpg','1536','1920','medical-clinics','19'),
('originals/medical-clinics/youth1-22bcd9e9.jpg','1536','1920','medical-clinics','20'),
('originals/medical-clinics/work-86577e97.jpg','1080','1350','medical-clinics','21'),
('originals/medical-clinics/work-fe6db06f.jpg','1536','1920','medical-clinics','22'),
('originals/medical-clinics/work-3c164df3.jpg','1080','1350','medical-clinics','23'),
('originals/medical-clinics/work-62a0946a.jpg','1536','1920','medical-clinics','24'),
('originals/medical-clinics/work-cf1b716f.jpg','1536','1920','medical-clinics','25'),
('originals/medical-clinics/work-a83a37a7.jpg','1080','1350','medical-clinics','26'),
('originals/medical-clinics/work-0fdc8bad.jpg','1536','1920','medical-clinics','27'),
('originals/automotive/545-70dc8e62.jpg','1080','1080','automotive','1'),
('originals/automotive/dsdfd-l-752b5d21.jpg','1080','1080','automotive','2'),
('originals/automotive/eew-recovered-fe3de5d2.jpg','1080','1080','automotive','3'),
('originals/automotive/eew-recovered-xxxxxxxxxxxpp-e2659805.jpg','1080','1080','automotive','4'),
('originals/automotive/patrol-0-83b99871.jpg','5197','4291','automotive','5'),
('originals/automotive/untitled00fcc-1a9bf3cf.jpg','1080','1080','automotive','6'),
('originals/automotive/uuuuuuuuuuuuu-d282738f.jpg','1080','1080','automotive','7'),
('originals/automotive/xxxxxxxxxxxxxxx-cb9dec20.jpg','2048','2048','automotive','8'),
('originals/automotive/11-9780571f.jpg','1080','1350','automotive','9'),
('originals/automotive/1-0f57466b.jpg','1536','1920','automotive','10'),
('originals/automotive/3-e536608d.jpg','1024','1024','automotive','11'),
('originals/automotive/work-05908db0.jpg','1632','2048','automotive','12'),
('originals/construction/3-61157fd2.jpg','1080','1350','construction','1'),
('originals/construction/4-1-07baefa6.jpg','1536','1920','construction','2'),
('originals/construction/master-35171b87.jpg','1080','1350','construction','3'),
('originals/construction/osg1-8b144c9f.jpg','1080','1350','construction','4'),
('originals/construction/qout10-5e4b3d88.jpg','1080','1350','construction','5'),
('originals/construction/qout2-c6fd2775.jpg','1080','1350','construction','6'),
('originals/construction/qout3-191abc21.jpg','1080','1350','construction','7'),
('originals/construction/qout4-a2f4492a.jpg','1080','1350','construction','8'),
('originals/construction/qout6-84182b57.jpg','1080','1350','construction','9'),
('originals/construction/qout7-39aa3261.jpg','1080','1350','construction','10'),
('originals/construction/qout8-6a54b907.jpg','1080','1350','construction','11'),
('originals/construction/quote1-6a694b04.jpg','1080','1350','construction','12'),
('originals/construction/whatsapp-image-2026-12-07-at-11-07-02-pm-2b9c8e35.jpg','1024','1280','construction','13'),
('originals/construction/whatsapp-image-2026-12-07-at-11-07-25-pm-a916c835.jpg','1024','1280','construction','14'),
('originals/construction/work-6602b444.jpg','1080','1350','construction','15'),
('originals/construction/work-1625821b.jpg','1536','1920','construction','16'),
('originals/construction/work-2941b719.jpg','1536','1920','construction','17'),
('originals/construction/work-2cbaf4fb.jpg','1536','1920','construction','18'),
('originals/construction/8-26511cdf.jpg','1080','1350','construction','19'),
('originals/construction/work-db033a07.jpg','1536','1920','construction','20'),
('originals/construction/work-dee4b6de.jpg','1080','1350','construction','21'),
('originals/construction/1-1-37981eb3.jpg','1080','1350','construction','22'),
('originals/construction/1-34f9f791.jpg','1080','1350','construction','23'),
('originals/construction/work-d376593f.jpg','1080','1350','construction','24'),
('originals/construction/work-b1d1d691.jpg','1080','1350','construction','25'),
('originals/construction/work-ef93596e.jpg','1080','1350','construction','26'),
('originals/construction/work-168a180d.jpg','1080','1350','construction','27'),
('originals/construction/3-a2d450b0.jpg','1080','1350','construction','28'),
('originals/construction/work-9314ce42.jpg','1080','1350','construction','29'),
('originals/construction/work-0f360c38.jpg','1536','1920','construction','30'),
('originals/construction/work-453a0dcd.jpg','1080','1350','construction','31'),
('originals/products-ecommerce/bf-1-1-f9c8021b.jpg','1080','1350','products-ecommerce','1'),
('originals/products-ecommerce/whatsapp-image-2026-12-07-at-11-59-56-pm-5305eb22.jpg','1024','1280','products-ecommerce','2'),
('originals/products-ecommerce/3-1-417ac639.jpg','1536','1920','products-ecommerce','3'),
('originals/products-ecommerce/work-28c3877c.jpg','1080','1350','products-ecommerce','4'),
('originals/products-ecommerce/7-d1f8035a.jpg','1536','1920','products-ecommerce','5'),
('originals/products-ecommerce/2-11b4da01.jpg','1080','1350','products-ecommerce','6'),
('originals/products-ecommerce/work-14e85d07.jpg','1080','1350','products-ecommerce','7'),
('originals/products-ecommerce/3-914dfb34.jpg','1080','1350','products-ecommerce','8'),
('originals/products-ecommerce/work-309d0f15.jpg','1080','1350','products-ecommerce','9'),
('originals/products-ecommerce/12-96c7e01d.jpg','1080','1350','products-ecommerce','10'),
('originals/products-ecommerce/2-11f006e9.jpg','1080','1350','products-ecommerce','11'),
('originals/products-ecommerce/3-12-a1e3d14e.jpg','1080','1350','products-ecommerce','12'),
('originals/products-ecommerce/1-473ab72b.jpg','1080','1350','products-ecommerce','13'),
('originals/products-ecommerce/2-2a63a5d3.jpg','1080','1350','products-ecommerce','14'),
('originals/products-ecommerce/2-25b402d3.jpg','1080','1350','products-ecommerce','15'),
('originals/products-ecommerce/2-12-3959cfdc.jpg','1080','1350','products-ecommerce','16'),
('originals/products-ecommerce/work-14f0aed0.jpg','1080','1350','products-ecommerce','17'),
('originals/products-ecommerce/work-036506fc.jpg','1080','1350','products-ecommerce','18'),
('originals/products-ecommerce/work-699cd04e.jpg','1080','1350','products-ecommerce','19'),
('originals/products-ecommerce/work-841e16d8.jpg','1080','1350','products-ecommerce','20'),
('originals/products-ecommerce/work-78a3f294.jpg','1080','1350','products-ecommerce','21'),
('originals/products-ecommerce/work-49af2f8f.jpg','1080','1350','products-ecommerce','22'),
('originals/products-ecommerce/work-45fede61.jpg','1080','1350','products-ecommerce','23')), originals as (
 select s.*,sec.id sector_id,sec.name_en,sec.name_ar,regexp_replace(regexp_replace(s.storage_path,'^originals/','optimized/'),'\.[^.]+$','') base
 from source s join public.sectors sec on sec.slug=s.sector_slug
), optimized as (
 select o.base,o.width,o.height,o.sector_id,o.storage_path,o.sort_order,o.name_en,o.name_ar,
 (select jsonb_object_agg(size,formats) from (
   select (regexp_match(name,'-([0-9]+)\.(webp|avif)$'))[1] size,
   jsonb_build_object('webp',max(name) filter(where name like '%.webp'),'avif',max(name) filter(where name like '%.avif')) formats
   from storage.objects where bucket_id='media' and name like o.base||'-%'
   group by size
 ) versions) paths
 from originals o
)
insert into public.media(storage_path,optimized_paths,alt_en,alt_ar,width,height,section,sort_order,sector_id)
select storage_path,paths,name_en||' design '||sort_order||' from the Trio Vibe work archive','تصميم '||sort_order||' في مجال '||name_ar||' من أرشيف أعمال Trio Vibe',width,height,'sector',sort_order,sector_id from optimized
on conflict(storage_path) do update set optimized_paths=excluded.optimized_paths,alt_en=excluded.alt_en,alt_ar=excluded.alt_ar,width=excluded.width,height=excluded.height,section=excluded.section,sort_order=excluded.sort_order,sector_id=excluded.sector_id;

-- 15-cases.sql
-- Case/media mapping kept exactly as on the original Trio Vibe site:
-- Beauty Select -> Pure Cosmetics creative, Luxury -> Comfort Serve creative
-- (this pairing was already on the original site; do not "swap" it or invent
-- replacement images). Reflection Point -> statistics-review creative,
-- Khadija -> live-session creative.
-- Numbers: 33x is the recorded *return* on the Reflection Point case
-- (metric labelled "Return"); 12x (stats/hero) is the best documented ROAS.
-- They are different measures - approved figures unchanged.
with c(slug,filename,title_en,title_ar,category_en,category_ar,description_en,description_ar,metric_en,metric_ar,sort_order) as (values
('reflection-point','trio-vibe-ad-statistics-review-800.webp','Reflection Point','Reflection Point','Media buying · Local services','ميديا باينج · خدمات محلية','A 33× return (case return, not ROAS) recorded on the case, driven by intent capture rather than added budget.','عائد مسجل 33× على الحالة (عائد الحالة، وليس ROAS)، مدفوع باستهداف نية الشراء لا بزيادة الميزانية.','33× Return','33× عائد',1),
('beauty-select','trio-vibe-social-pure-cosmetics-1400.webp','Beauty Select','Beauty Select','E-commerce · Performance','تجارة إلكترونية · أداء','Orders increased from 21 to 78.','ارتفعت الطلبات من 21 إلى 78.','21 → 78 Orders','21 → 78 طلبًا',2),
('luxury','trio-vibe-social-comfort-serve-1400.webp','Luxury','Luxury','Premium retail · Performance','تجزئة فاخرة · أداء','A 4.33× return on ad spend recorded across the case.','عائد على الإنفاق الإعلاني 4.33× مسجل عبر الحالة.','4.33× ROAS','4.33× ROAS',3),
('khadija','trio-vibe-ad-live-session-800.webp','Khadija','خديجة','E-commerce · Saudi Arabia','تجارة إلكترونية · السعودية','158,900 SAR in sales generated, with a lowest recorded CPA of 7.5 SAR.','مبيعات بقيمة 158,900 ر.س، مع أقل تكلفة اكتساب عميل مسجلة 7.5 ر.س.','158,900 SAR Sales · 7.5 SAR Lowest CPA','158,900 ر.س مبيعات · 7.5 ر.س أقل CPA',4))
insert into public.cases(slug,media_id,title_en,title_ar,category_en,category_ar,description_en,description_ar,metric_en,metric_ar,sort_order) select c.slug,m.id,c.title_en,c.title_ar,c.category_en,c.category_ar,c.description_en,c.description_ar,c.metric_en,c.metric_ar,c.sort_order from c join public.media m on m.storage_path='originals/shared/'||c.filename on conflict(slug) do update set media_id=excluded.media_id,title_en=excluded.title_en,title_ar=excluded.title_ar,category_en=excluded.category_en,category_ar=excluded.category_ar,description_en=excluded.description_en,description_ar=excluded.description_ar,metric_en=excluded.metric_en,metric_ar=excluded.metric_ar,sort_order=excluded.sort_order;

-- 16-portfolio.sql
with p(title_en,title_ar,category,description_en,description_ar,tags_en,tags_ar,filename,sort_order) as (values
('Brand Marks','علامات تجارية','Branding','A selection of identity marks across construction, beauty, retail and service categories.','مجموعة شعارات لقطاعات الإنشاء والتجميل والتجزئة والخدمات.','Logo design · Identity','تصميم شعارات · هوية','trio-vibe-brand-logo-wall-1400.webp',1),
('Logo Design Suite','مجموعة تصميم الشعارات','Branding','Identity work built as a system — mark, type, spacing rules and application.','هوية مبنية كنظام — علامة وخطوط وقواعد مسافات وتطبيق.','Identity systems','أنظمة هوية','trio-vibe-divider-logo-designs-1400.webp',2),
('Dr Enjy Clinic','Dr Enjy Clinic','Social Media','A treatment-led feed system with a consistent editorial frame.','نظام فيد يقوده العلاج بإطار تحريري ثابت.','Aesthetics · Feed system','تجميل · نظام فيد','trio-vibe-social-dr-enjy-clinic-1400.webp',3),
('Derma Glow Clinic','Derma Glow Clinic','Social Media','Warm, clean skincare visuals designed to read instantly in a crowded feed.','تصاميم دافئة ونظيفة للعناية بالبشرة تُقرأ فورًا وسط فيد مزدحم.','Skincare · Feed system','عناية بالبشرة · نظام فيد','trio-vibe-social-derma-glow-clinic-1400.webp',4),
('LA Clinic','LA Clinic','Social Media','A dental and aesthetics feed built around a single recognisable frame.','فيد للأسنان والتجميل مبني حول إطار واحد مميز.','Dental · Feed system','أسنان · نظام فيد','trio-vibe-social-la-clinic-1400.webp',5),
('Vie La Bella Clinic','Vie La Bella Clinic','Social Media','A bolder colour direction for a clinic that needed to stand apart locally.','اتجاه لوني أكثر جرأة لعيادة تحتاج للتميز محليًا.','Aesthetics · Feed system','تجميل · نظام فيد','trio-vibe-social-vie-la-bella-clinic-1400.webp',6),
('Divine Clinic','Divine Clinic','Social Media','Offer-led posts where the price and the promise stay legible at thumbnail size.','منشورات تقودها العروض مع سعر ووعد واضحين بحجم الصورة المصغرة.','Aesthetics · Offers','تجميل · عروض','trio-vibe-social-divine-clinic-1400.webp',7),
('Ava Clinic','Ava Clinic','Social Media','A restrained neutral palette applied across a full monthly plan.','لوحة ألوان محايدة وهادئة مطبقة على خطة شهرية كاملة.','Aesthetics · Feed system','تجميل · نظام فيد','trio-vibe-social-ava-clinic-1400.webp',8),
('Dr Nader Momtaz','Dr Nader Momtaz','Social Media','Medical education content translated into visuals a non-specialist can follow.','محتوى تعليمي طبي مترجم إلى تصاميم يفهمها غير المتخصص.','Ophthalmology · Education','عيون · تعليم','trio-vibe-social-dr-nader-momtaz-1400.webp',9),
('Dr Ahmed Behery Clinic','Dr Ahmed Behery Clinic','Social Media','Awareness content that stays clinical without going cold.','محتوى توعوي يحافظ على الطابع الطبي دون أن يفقد الدفء.','Medical · Awareness','طبي · توعية','trio-vibe-social-dr-ahmed-behery-clinic-1400.webp',10),
('Dr Ahmed Gamal Clinic','Dr Ahmed Gamal Clinic','Social Media','High-contrast awareness posts using hazard cues to force a stop-scroll.','منشورات توعوية عالية التباين تستخدم إشارات التحذير لإيقاف التمرير.','Medical · Awareness','طبي · توعية','trio-vibe-social-dr-ahmed-gamal-clinic-1400.webp',11),
('Weboost Agency','Weboost Agency','Social Media','Industrial and contracting services presented with an unexpectedly premium finish.','خدمات صناعية ومقاولات مقدمة بلمسة فاخرة غير متوقعة.','B2B services · Feed system','خدمات أعمال · نظام فيد','trio-vibe-social-weboost-agency-1400.webp',12),
('OSG Group','OSG Group','Social Media','Property launch visuals with a gold-on-dark editorial treatment.','تصاميم إطلاق عقاري بمعالجة تحريرية ذهبية على خلفية داكنة.','Real estate · Feed system','عقارات · نظام فيد','trio-vibe-social-osg-group-1400.webp',13),
('Comfort Serve','Comfort Serve','Social Media','Business services offers structured so the number leads the frame.','عروض خدمات أعمال مبنية بحيث يقود الرقم الإطار.','Services · Offers','خدمات · عروض','trio-vibe-social-comfort-serve-1400.webp',14),
('Baqyat Foundation','Baqyat Foundation','Social Media','Donation campaign design where clarity matters more than decoration.','تصميم حملة تبرعات تكون فيه الوضوح أهم من الزخرفة.','Non-profit · Campaign','غير ربحي · حملة','trio-vibe-social-baqyat-foundation-1400.webp',15),
('Pure Cosmetics','Pure Cosmetics','Social Media','Product-forward creative built to sit directly into paid placements.','محتوى إعلاني يقوده المنتج ومصمم للاستخدام المباشر في الإعلانات المدفوعة.','Beauty retail · Product','تجزئة تجميل · منتج','trio-vibe-social-pure-cosmetics-1400.webp',16),
('Rosél','Rosél','Social Media','A soft violet system for a beauty range that needed a calmer voice.','نظام بنفسجي هادئ لمجموعة تجميل تحتاج صوتًا أكثر هدوءًا.','Beauty · Feed system','تجميل · نظام فيد','trio-vibe-social-weboost-rosel-1400.webp',17),
('Sports Podcast','بودكاست رياضي','Video','Episode identity and thumbnail language for a recurring conversation series.','هوية حلقات ولغة صور مصغرة لسلسلة حوارية دورية.','Series identity · Editing','هوية سلسلة · مونتاج','trio-vibe-video-sports-podcast-800.webp',18),
('History Series','سلسلة تاريخية','Video','Cinematic key art for a documentary-style episodic release.','غلاف سينمائي لإصدار حلقات بأسلوب وثائقي.','Documentary · Key art','وثائقي · غلاف','trio-vibe-video-history-series-800.webp',19),
('Statistics Lesson','درس الإحصاء','Video','Education content packaged so the topic reads before the click.','محتوى تعليمي مغلف بحيث يُفهم الموضوع قبل النقر.','Education · Thumbnails','تعليم · صور مصغرة','trio-vibe-video-statistics-lesson-800.webp',20),
('Secondary School Campaign','حملة المرحلة الثانوية','Video','A course launch campaign built across video covers and paid placements.','حملة إطلاق دورة ممتدة عبر أغلفة الفيديو والمواضع المدفوعة.','Education · Campaign','تعليم · حملة','trio-vibe-video-secondary-school-campaign-800.webp',21),
('New Star Workshop','ورشة النجم الجديد','Video','On-location episodic content shot and cut as a repeatable format.','محتوى حلقات مصور في الموقع وممنتج كقالب قابل للتكرار.','On-location · Series','تصوير في الموقع · سلسلة','trio-vibe-video-new-star-workshop-800.webp',22))
insert into public.portfolio_items(title_en,title_ar,category,description_en,description_ar,tags_en,tags_ar,media_id,sort_order) select p.title_en,p.title_ar,p.category,p.description_en,p.description_ar,p.tags_en,p.tags_ar,m.id,p.sort_order from p join public.media m on m.storage_path='originals/shared/'||p.filename on conflict do nothing;
create unique index if not exists portfolio_title_unique on public.portfolio_items(title_en);

-- 17-capabilities.sql
insert into public.capabilities (discipline,title_en,title_ar,description_en,description_ar,sort_order) values
('Brand','Logo Design','تصميم الشعارات','Marks built to survive scale — from a storefront sign down to a 32px avatar.','شعارات تحافظ على وضوحها من لافتة المتجر حتى صورة 32 بكسل.',1),
('Brand','Brand Identity','الهوية البصرية','Type, colour, layout and rules that make every asset recognisably yours.','خطوط وألوان وتخطيط وقواعد تجعل كل أصل مميزًا لعلامتك.',2),
('Brand','Branding Strategy','استراتيجية العلامة','Positioning, tone and message architecture defined before a single pixel moves.','التموضع والنبرة وبنية الرسائل تُحدد قبل تحريك أي بكسل.',3),
('Content','Social Media Design','تصميم السوشيال ميديا','Feed systems designed as a set, not as one-off posts that drift apart.','أنظمة فيد مصممة كمجموعة، لا منشورات منفصلة متباعدة.',1),
('Content','Social Media Management','إدارة السوشيال ميديا','Planning, publishing and community rhythm kept consistent month over month.','تخطيط ونشر وإيقاع مجتمع ثابت شهرًا بعد شهر.',2),
('Content','Content Creation','صناعة المحتوى','Copy, art direction and production shaped around what the platform rewards.','كتابة وإخراج فني وإنتاج مبني على ما تكافئه المنصة.',3),
('Content','Video Editing','مونتاج الفيديو','Pacing, sound and grade that hold attention past the first three seconds.','إيقاع وصوت وتلوين يحافظ على الانتباه بعد أول ثلاث ثوانٍ.',4),
('Content','Reels / Short-form','ريلز / فيديو قصير','Vertical formats written for the hook and cut for the retention curve.','صيغ رأسية مكتوبة للهوك وممنتجة وفق منحنى الاحتفاظ.',5),
('Performance','Paid Advertising','الإعلانات المدفوعة','Campaign structures, audiences and creative testing tied to profit, not vanity reach.','بنية حملات وجماهير واختبار محتوى إعلاني مرتبطة بالربح لا بالوصول الشكلي.',1),
('Performance','Media Buying','ميديا باينج','Budget allocation and bidding decisions managed against tracked return.','توزيع ميزانية وقرارات مزايدة تُدار وفق عائد متتبع.',2),
('Performance','Creative Strategy','استراتيجية المحتوى الإعلاني','Angles, offers and hooks derived from data instead of guesswork.','زوايا وعروض وبدايات إعلان مستمدة من البيانات لا من التخمين.',3),
('Performance','Marketing Strategy','استراتيجية التسويق','The full picture: audience, funnel, channel mix and what to fix first.','الصورة الكاملة: الجمهور والقمع ومزيج القنوات وما يجب إصلاحه أولًا.',4) on conflict (id) do nothing;
create unique index if not exists capability_title_unique on public.capabilities(title_en);
-- 18-channels.sql
insert into public.channels (title_en,title_ar,kind_en,kind_ar,description_en,description_ar,sort_order) values
('Meta Ads','Meta Ads','Paid','مدفوع','Facebook & Instagram campaign structures, creative testing and budget scaling.','بنية حملات Facebook وInstagram واختبار المحتوى الإعلاني وتوسيع الميزانية.',1),
('Instagram','Instagram','Organic','نمو طبيعي','Feed systems, reels and community rhythm designed as one recognisable set.','أنظمة فيد وريلز وإيقاع مجتمع مصممة كمجموعة واحدة مميزة.',2),
('TikTok','TikTok','Organic + Paid','نمو طبيعي + مدفوع','Short-form built for the hook, cut against the retention curve.','فيديو قصير مبني للهوك ومقصوص وفق منحنى الاحتفاظ.',3),
('Snapchat','Snapchat','Paid','مدفوع','Gulf-market reach campaigns with creative shaped for the platform''s pace.','حملات وصول للسوق الخليجي بمحتوى إعلاني يناسب إيقاع المنصة.',4),
('Google & YouTube','Google & YouTube','Paid','مدفوع','Intent capture through search and video placements tied to tracked outcomes.','التقاط نية الشراء عبر البحث والفيديو مع نتائج قابلة للتتبع.',5),
('WhatsApp','WhatsApp','Conversion','تحويل','Conversation-led funnels where the booking actually happens.','قنوات تحويل تقودها المحادثات حيث يتم الحجز فعليًا.',6) on conflict (id) do nothing;
create unique index if not exists channel_title_unique on public.channels(title_en);
-- 19-pillars.sql
insert into public.pillars (title_en,title_ar,description_en,description_ar,sort_order) values
('Analysis first','التحليل أولًا','We audit before we build. What works, what blocks, what changes.','ندقق قبل أن نبني: ما يعمل، ما يعطل، ما يتغير.',1),
('Strategy second','الاستراتيجية ثانيًا','Positioning and direction decided before a single deliverable.','التموضع والاتجاه يُحسمان قبل أي مخرج.',2),
('Execution that ships','تنفيذ يُسلّم','Identity, content and campaigns produced as one system.','الهوية والمحتوى والحملات تُنتج كنظام واحد.',3),
('Growth you can track','نمو يمكن تتبعه','We measure by outcomes, not by volume of output.','نقيس بالنتائج، لا بحجم المخرجات.',4) on conflict (id) do nothing;
create unique index if not exists pillar_title_unique on public.pillars(title_en);
-- 20-steps.sql
insert into public.process_steps (title_en,title_ar,description_en,description_ar,sort_order) values
('Audit','التدقيق','Understand the brand, the market, the audience and the current situation before anything gets built.','فهم العلامة والسوق والجمهور والوضع الحالي قبل بناء أي شيء.',1),
('Strategy','الاستراتيجية','Define positioning, creative direction and the growth approach that fits the business.','تحديد التموضع والاتجاه الإبداعي وطريقة النمو المناسبة للعمل.',2),
('Create','الإنشاء','Build the visual identity, the content and the campaign creative as one connected system.','بناء الهوية والمحتوى ومحتوى إعلاني الحملة كنظام واحد متصل.',3),
('Launch','الإطلاق','Deploy the work and put campaigns live where paid distribution is part of the plan.','نشر العمل وتشغيل الحملات حيث يكون التوزيع المدفوع جزءًا من الخطة.',4),
('Optimize','التحسين','Read the performance, cut what does not work and improve what actually moves the number.','قراءة الأداء وإيقاف ما لا يعمل وتطوير ما يحرك الرقم فعلًا.',5) on conflict (id) do nothing;
create unique index if not exists step_title_unique on public.process_steps(title_en);
-- 21-founders.sql
-- Founder specialty/bio is not present in the source data (role only);
-- the Team section renders bio when it is filled in admin. Do not invent bios.
with f(name_en,name_ar,filename,sort_order) as (values ('Momen Tarek','مومن طارق','trio-vibe-founder-momen-tarek-640.webp',1),('Abdelrahman Osman','عبدالرحمن عثمان','trio-vibe-founder-abdelrahman-osman-640.webp',2),('Mahmoud Abdullah','محمود عبدالله','trio-vibe-founder-mahmoud-abdullah-640.webp',3))
insert into public.founders(name_en,name_ar,role_en,role_ar,media_id,sort_order) select f.name_en,f.name_ar,'Founder','مؤسس',m.id,f.sort_order from f join public.media m on m.storage_path='originals/shared/'||f.filename on conflict do nothing;
create unique index if not exists founder_name_unique on public.founders(name_en);
update public.sections set media_id=(select id from public.media where storage_path='originals/shared/trio-vibe-portfolio-cover-1400.webp') where key='hero';
-- Positioning visual = brand logo wall (related identity work). The section
-- hides any table-of-contents visual instead of showing an unrelated image.
update public.sections set media_id=(select id from public.media where storage_path='originals/shared/trio-vibe-brand-logo-wall-1400.webp') where key='positioning';

-- 22-tools.sql
insert into public.tool_groups(title_en,title_ar,sort_order) values('Design','التصميم',1) on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Adobe Photoshop','Adobe Photoshop',1 from public.tool_groups where title_en='Design' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Adobe Illustrator','Adobe Illustrator',2 from public.tool_groups where title_en='Design' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Adobe After Effects','Adobe After Effects',3 from public.tool_groups where title_en='Design' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Figma','Figma',4 from public.tool_groups where title_en='Design' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Canva Pro','Canva Pro',5 from public.tool_groups where title_en='Design' on conflict do nothing;
insert into public.tool_groups(title_en,title_ar,sort_order) values('Video','الفيديو',2) on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Adobe Premiere Pro','Adobe Premiere Pro',1 from public.tool_groups where title_en='Video' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'CapCut Pro','CapCut Pro',2 from public.tool_groups where title_en='Video' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'DaVinci Resolve','DaVinci Resolve',3 from public.tool_groups where title_en='Video' on conflict do nothing;
insert into public.tool_groups(title_en,title_ar,sort_order) values('Growth','النمو',3) on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Meta Ads Manager','Meta Ads Manager',1 from public.tool_groups where title_en='Growth' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'TikTok Ads Manager','TikTok Ads Manager',2 from public.tool_groups where title_en='Growth' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Snapchat Ads','Snapchat Ads',3 from public.tool_groups where title_en='Growth' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Google Ads','Google Ads',4 from public.tool_groups where title_en='Growth' on conflict do nothing;
insert into public.tool_groups(title_en,title_ar,sort_order) values('Measurement','القياس',4) on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'GA4','GA4',1 from public.tool_groups where title_en='Measurement' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Meta Pixel','Meta Pixel',2 from public.tool_groups where title_en='Measurement' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Conversions API','Conversions API',3 from public.tool_groups where title_en='Measurement' on conflict do nothing;
insert into public.tools(group_id,title_en,title_ar,sort_order) select id,'Looker Studio','Looker Studio',4 from public.tool_groups where title_en='Measurement' on conflict do nothing;
create unique index if not exists tool_group_title_unique on public.tool_groups(title_en); create unique index if not exists tool_group_item_unique on public.tools(group_id,title_en);
-- 23-documents.sql
insert into public.documents (language,title_en,title_ar,description_en,description_ar,storage_path,page_count,sort_order) values
('en','Trio Vibe Content Plan','خطة محتوى Trio Vibe — الإنجليزية','The Trio Vibe content system in English.','نظام محتوى Trio Vibe بالإنجليزية.','content-plan/trio-vibe-content-plan-en.pdf',11,1),
('ar','Trio Vibe Content Plan — Arabic','خطة محتوى Trio Vibe — العربية','The Trio Vibe content system in Arabic.','نظام محتوى Trio Vibe بالعربية.','content-plan/trio-vibe-content-plan-ar.pdf',11,2) on conflict (language) do update set title_en=excluded.title_en,title_ar=excluded.title_ar,description_en=excluded.description_en,description_ar=excluded.description_ar,storage_path=excluded.storage_path,page_count=excluded.page_count,sort_order=excluded.sort_order;

-- 24-services.sql
insert into public.services (slug,discipline,title_en,title_ar,intro_en,intro_ar,status,sort_order) values
('brand','Brand','Brand','البراند','Identity work that fixes how the business is understood before anything is produced.','هوية تضبط كيفية فهم العمل قبل إنتاج أي شيء.','published',1),
('content','Content','Content','المحتوى','The output engine — feeds, film and copy produced as one recognisable system.','محرك المخرجات — فيد وفيلم وكتابة تُنتج كنظام واحد مميز.','published',2),
('performance','Performance','Performance','الأداء','Paid distribution and strategy managed against tracked return, not reach.','توزيع مدفوع واستراتيجية تُدار وفق عائد متتبع، لا الوصول.','published',3),
('logo-design','Brand','Logo Design','تصميم الشعارات','Marks built to survive scale — from a storefront sign down to a 32px avatar.','شعارات تحافظ على وضوحها من لافتة المتجر حتى صورة 32 بكسل.','published',11),
('brand-identity','Brand','Brand Identity','الهوية البصرية','Type, colour, layout and rules that make every asset recognisably yours.','خطوط وألوان وتخطيط وقواعد تجعل كل أصل مميزًا لعلامتك.','published',12),
('branding-strategy','Brand','Branding Strategy','استراتيجية العلامة','Positioning, tone and message architecture defined before a single pixel moves.','التموضع والنبرة وبنية الرسائل تُحدد قبل تحريك أي بكسل.','published',13),
('social-media-design','Content','Social Media Design','تصميم السوشيال ميديا','Feed systems designed as a set, not as one-off posts that drift apart.','أنظمة فيد مصممة كمجموعة، لا منشورات منفصلة متباعدة.','published',11),
('social-media-management','Content','Social Media Management','إدارة السوشيال ميديا','Planning, publishing and community rhythm kept consistent month over month.','تخطيط ونشر وإيقاع مجتمع ثابت شهرًا بعد شهر.','published',12),
('content-creation','Content','Content Creation','صناعة المحتوى','Copy, art direction and production shaped around what the platform rewards.','كتابة وإخراج فني وإنتاج مبني على ما تكافئه المنصة.','published',13),
('video-editing','Content','Video Editing','مونتاج الفيديو','Pacing, sound and grade that hold attention past the first three seconds.','إيقاع وصوت وتلوين يحافظ على الانتباه بعد أول ثلاث ثوانٍ.','published',14),
('reels-short-form','Content','Reels / Short-form','ريلز / فيديو قصير','Vertical formats written for the hook and cut for the retention curve.','صيغ رأسية مكتوبة للهوك وممنتجة وفق منحنى الاحتفاظ.','published',15),
('paid-advertising','Performance','Paid Advertising','الإعلانات المدفوعة','Campaign structures, audiences and creative testing tied to profit, not vanity reach.','بنية حملات وجماهير واختبار محتوى إعلاني مرتبطة بالربح لا بالوصول الشكلي.','published',11),
('media-buying','Performance','Media Buying','ميديا باينج','Budget allocation and bidding decisions managed against tracked return.','توزيع ميزانية وقرارات مزايدة تُدار وفق عائد متتبع.','published',12),
('creative-strategy','Performance','Creative Strategy','استراتيجية المحتوى الإعلاني','Angles, offers and hooks derived from data instead of guesswork.','زوايا وعروض وبدايات إعلان مستمدة من البيانات لا من التخمين.','published',13),
('marketing-strategy','Performance','Marketing Strategy','استراتيجية التسويق','The full picture: audience, funnel, channel mix and what to fix first.','الصورة الكاملة: الجمهور والقمع ومزيج القنوات وما يجب إصلاحه أولًا.','published',14) on conflict (slug) do update set discipline=excluded.discipline,title_en=excluded.title_en,title_ar=excluded.title_ar,intro_en=excluded.intro_en,intro_ar=excluded.intro_ar,status=excluded.status,sort_order=excluded.sort_order;

-- 25-faqs.sql
insert into public.faqs(service_id,question_en,question_ar,answer_en,answer_ar,sort_order) select id,'What is included in Brand?','ماذا يشمل البراند؟','This discipline includes Logo Design, Brand Identity, Branding Strategy. The exact scope follows the audit and strategy.','يشمل هذا التخصص تصميم الشعارات، الهوية البصرية، استراتيجية العلامة. تتحدد الحزمة الدقيقة بعد التدقيق والاستراتيجية.',1 from public.services where slug='brand' on conflict do nothing;
insert into public.faqs(service_id,question_en,question_ar,answer_en,answer_ar,sort_order) select id,'How does an engagement start?','كيف يبدأ العمل؟','Every engagement starts with analysis, then strategy, creation, launch and optimization as needed.','يبدأ كل عمل بالتحليل ثم الاستراتيجية والإنشاء والإطلاق والتحسين حسب الحاجة.',2 from public.services where slug='brand' on conflict do nothing;
insert into public.faqs(service_id,question_en,question_ar,answer_en,answer_ar,sort_order) select id,'What is included in Content?','ماذا يشمل المحتوى؟','This discipline includes Social Media Design, Social Media Management, Content Creation, Video Editing, Reels / Short-form. The exact scope follows the audit and strategy.','يشمل هذا التخصص تصميم السوشيال ميديا، إدارة السوشيال ميديا، صناعة المحتوى، مونتاج الفيديو، ريلز / فيديو قصير. تتحدد الحزمة الدقيقة بعد التدقيق والاستراتيجية.',1 from public.services where slug='content' on conflict do nothing;
insert into public.faqs(service_id,question_en,question_ar,answer_en,answer_ar,sort_order) select id,'How does an engagement start?','كيف يبدأ العمل؟','Every engagement starts with analysis, then strategy, creation, launch and optimization as needed.','يبدأ كل عمل بالتحليل ثم الاستراتيجية والإنشاء والإطلاق والتحسين حسب الحاجة.',2 from public.services where slug='content' on conflict do nothing;
insert into public.faqs(service_id,question_en,question_ar,answer_en,answer_ar,sort_order) select id,'What is included in Performance?','ماذا يشمل الأداء؟','This discipline includes Paid Advertising, Media Buying, Creative Strategy, Marketing Strategy. The exact scope follows the audit and strategy.','يشمل هذا التخصص الإعلانات المدفوعة، ميديا باينج، استراتيجية المحتوى الإعلاني، استراتيجية التسويق. تتحدد الحزمة الدقيقة بعد التدقيق والاستراتيجية.',1 from public.services where slug='performance' on conflict do nothing;
insert into public.faqs(service_id,question_en,question_ar,answer_en,answer_ar,sort_order) select id,'How does an engagement start?','كيف يبدأ العمل؟','Every engagement starts with analysis, then strategy, creation, launch and optimization as needed.','يبدأ كل عمل بالتحليل ثم الاستراتيجية والإنشاء والإطلاق والتحسين حسب الحاجة.',2 from public.services where slug='performance' on conflict do nothing;

-- 26-article-categories.sql
insert into public.article_categories (slug,title_en,title_ar,sort_order) values
('marketing-news','Marketing News','أخبار التسويق',1),
('new-tools','New Tools','أدوات جديدة',2),
('e-marketing-tips','E-Marketing Tips','نصائح التسويق الإلكتروني',3),
('brand-identity','Brand Identity','الهوية البصرية',4),
('content-social-media','Content & Social Media','المحتوى والسوشيال ميديا ميديا',5),
('performance-media-buying','Performance & Media Buying','الأداء وشراء الإعلانات',6),
('sector-guides','Sector Guides','أدلة القطاعات',7) on conflict (slug) do update set title_en=excluded.title_en,title_ar=excluded.title_ar,sort_order=excluded.sort_order;

-- 27-articles.sql
with a(slug_en,slug_ar,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,cat,service,sector,intent_en,intent_ar) as (values
('tool-update-template','tool-update-template','Template: Tool update','قالب: تحديث أداة','Reusable internal template for a reviewed tool update.','قالب داخلي قابل لإعادة الاستخدام لتحديث أداة.','## What changed

## Why it matters for brands

## What to do about it

## Source','## ما الذي تغير

## لماذا يهم العلامات

## ما الذي نفعله

## المصدر','new-tools','content','','Tool update editorial planning','تخطيط تحريري لتحديث أداة'),
('e-marketing-tip-template','e-marketing-tip-template','Template: E-marketing tip','قالب: نصيحة تسويق إلكتروني','Reusable internal template for a practical marketing tip.','قالب داخلي قابل لإعادة الاستخدام لنصيحة تسويقية.','## Problem

## Steps

## Example

## CTA','## المشكلة

## الخطوات

## مثال

## دعوة لإجراء','e-marketing-tips','content','','Practical tip editorial planning','تخطيط تحريري لنصيحة عملية'),
('content-plan-includes','content-plan-includes','What a content plan actually includes before you post anything','ماذا تتضمن خطة المحتوى قبل نشر أي شيء','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## What to include

## Example

## Next step','## المشكلة

## مكونات الخطة

## مثال

## الخطوة التالية','e-marketing-tips','content','','Explain the practical components of a reviewed content plan.','شرح مكونات خطة المحتوى العملية.'),
('logo-vs-brand-identity','logo-vs-brand-identity','Logo vs brand identity: what a business actually needs first','الشعار مقابل الهوية: ما الذي يحتاجه العمل أولًا','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## Logo

## Identity system

## Decision steps','## المشكلة

## الشعار

## نظام الهوية

## خطوات القرار','brand-identity','brand','','Help a business choose the right starting point.','مساعدة الشركات على اختيار نقطة البداية.'),
('read-meta-ads-results','read-meta-ads-results','How to read Meta Ads results — CPA, ROAS, and what to fix first','كيف تقرأ نتائج Meta Ads — CPA وROAS وما تصلحه أولًا','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## CPA and ROAS

## Diagnosis steps

## What to fix first','## المشكلة

## CPA وROAS

## خطوات التشخيص

## ما تصلحه أولًا','performance-media-buying','performance','','Practical campaign-reading steps tied to performance work.','خطوات عملية لقراءة الحملات وتحسينها.'),
('social-media-for-clinics','social-media-for-clinics','Social media for clinics: content that builds trust without medical claims','سوشيال ميديا للعيادات: محتوى يبني الثقة دون ادعاءات طبية','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## Trust steps

## Clinic example

## Review checklist','## المشكلة

## خطوات الثقة

## مثال للعيادات

## قائمة المراجعة','sector-guides','content','medical-clinics','Practical clinic content guidance without medical claims.','إرشادات محتوى للعيادات دون ادعاءات طبية.'),
('construction-marketing','construction-marketing','Marketing for construction and contracting companies: showing work that wins clients','تسويق شركات المقاولات: عرض الأعمال التي تكسب العملاء','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## Proof steps

## Project example

## Contact CTA','## المشكلة

## خطوات الإثبات

## مثال مشروع

## دعوة للتواصل','sector-guides','content','construction','Show construction work clearly for prospective clients.','عرض أعمال المقاولات بوضوح للعملاء المحتملين.'),
('clicks-no-whatsapp','clicks-no-whatsapp','Why your ads get clicks but no WhatsApp conversations','لماذا تحصل إعلاناتك على نقرات دون محادثات واتساب','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## Funnel checks

## Example

## What to fix','## المشكلة

## فحص القمع

## مثال

## ما تصلحه','performance-media-buying','performance','','Diagnose the path from click to WhatsApp conversation.','تشخيص المسار من النقرة إلى محادثة واتساب.'),
('feed-system','feed-system','The feed system: making a brand recognisable in a crowded feed','نظام الفيد: جعل العلامة مميزة وسط المحتوى المزدحم','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## System steps

## Feed example

## Review CTA','## المشكلة

## خطوات النظام

## مثال فيد

## دعوة للمراجعة','content-social-media','content','beauty-aesthetics','Explain a repeatable visual feed system.','شرح نظام فيد بصري قابل للتكرار.'),
('boosting-vs-campaign','boosting-vs-campaign','Boosting a post vs running a structured campaign','ترويج منشور مقابل تشغيل حملة منظمة','Draft outline only — not ready for publication.','مسودة هيكل فقط — غير جاهزة للنشر.','## Problem

## Comparison steps

## Example

## Campaign CTA','## المشكلة

## خطوات المقارنة

## مثال

## دعوة للحملة','e-marketing-tips','performance','','Compare boosting with structured campaign decisions.','مقارنة الترويج بقرارات الحملة المنظمة.'))
insert into public.articles(slug_en,slug_ar,title_en,title_ar,excerpt_en,excerpt_ar,body_en,body_ar,category_id,status,visible,search_intent_en,search_intent_ar) select a.slug_en,a.slug_ar,a.title_en,a.title_ar,a.excerpt_en,a.excerpt_ar,a.body_en,a.body_ar,c.id,'draft',false,a.intent_en,a.intent_ar from a left join public.article_categories c on c.slug=a.cat on conflict(slug_en) do update set title_en=excluded.title_en,title_ar=excluded.title_ar,excerpt_en=excluded.excerpt_en,excerpt_ar=excluded.excerpt_ar,body_en=excluded.body_en,body_ar=excluded.body_ar,category_id=excluded.category_id,search_intent_en=excluded.search_intent_en,search_intent_ar=excluded.search_intent_ar where public.articles.status='draft';
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='tool-update-template' and s.slug='content' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='e-marketing-tip-template' and s.slug='content' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='content-plan-includes' and s.slug='content' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='logo-vs-brand-identity' and s.slug='brand' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='read-meta-ads-results' and s.slug='performance' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='social-media-for-clinics' and s.slug='content' on conflict do nothing;
insert into public.article_sectors(article_id,sector_id) select a.id,s.id from public.articles a,public.sectors s where a.slug_en='social-media-for-clinics' and s.slug='medical-clinics' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='construction-marketing' and s.slug='content' on conflict do nothing;
insert into public.article_sectors(article_id,sector_id) select a.id,s.id from public.articles a,public.sectors s where a.slug_en='construction-marketing' and s.slug='construction' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='clicks-no-whatsapp' and s.slug='performance' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='feed-system' and s.slug='content' on conflict do nothing;
insert into public.article_sectors(article_id,sector_id) select a.id,s.id from public.articles a,public.sectors s where a.slug_en='feed-system' and s.slug='beauty-aesthetics' on conflict do nothing;
insert into public.article_services(article_id,service_id) select a.id,s.id from public.articles a,public.services s where a.slug_en='boosting-vs-campaign' and s.slug='performance' on conflict do nothing;

-- 28-admin.sql
insert into public.admin_users (email,role,active) values
('abdoooha131ssan@gmail.com','admin',true) on conflict (email) do update set role=excluded.role,active=excluded.active;

-- 29-redirects.sql
insert into public.redirects (old_path,new_path,status_code,sort_order) values
('/insights','/en/insights',301,1),
('/work','/en/work',301,2),
('/contact','/en/contact',301,3) on conflict (old_path) do update set new_path=excluded.new_path,status_code=excluded.status_code,sort_order=excluded.sort_order;
