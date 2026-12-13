-- Home review fixes (data side). Idempotent; safe to re-run.
-- 1) 12x wording: documented ROAS, not "best" (33x is a case return).
update public.stats set label_en = 'Documented ROAS', label_ar = 'ROAS موثقة'
where value = 12 and label_en ilike '%ROAS%';
-- 2) Team claim softened until founder specialties/bios are filled in admin.
update public.sections
set headline_en = 'Meet the Trio.', headline_ar = 'تعرّف على الثلاثي.',
    sub_en = 'Three founders, one accountable team — you work with us directly.',
    sub_ar = 'ثلاثة مؤسسين، فريق واحد مسؤول — تتعامل معنا مباشرة.'
where key = 'team';
-- 3) Case creatives belong to other brands; detach them so no page shows
--    another brand's image under a case title. Reattach matching media in
--    admin when supplied.
update public.cases set media_id = null
where slug in ('reflection-point', 'beauty-select', 'luxury', 'khadija');
