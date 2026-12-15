-- STATUS 2026-12-15: PARTLY SUPERSEDED by 202612150001 (founders/author_id
-- drop, now guarded below). Section copy/media cleanup exist ONLY here.
-- See docs/DB-AND-ASSETS.md.
-- About us cleanup. Apply via Lovable/Supabase (project rule: do not edit
-- supabase/migrations by hand). The public site already hides personal names
-- in code; this removes the legacy records from the live database too.
-- Idempotent: safe to run more than once.

-- Replace the legacy team section with the About us section.
update public.sections
set key = 'about',
    eyebrow_en = '08 — About us',
    eyebrow_ar = '08 — من نحن',
    headline_en = 'Every brand has a case.',
    headline_ar = 'كل براند عنده قضية.',
    sub_en = 'We gather evidence, connect the threads, and turn identity, content and advertising into one measurable system.',
    sub_ar = 'نجمع الأدلة، نربط الخيوط، ونحوّل الهوية والمحتوى والإعلان إلى نظام واحد يجيب نتيجة تتقاس.',
    body_en = '',
    body_ar = '',
    media_id = null,
    visible = true
where key = 'team'
  and not exists (select 1 from public.sections where key = 'about');

delete from public.sections where key = 'team';

-- Remove the old three-specialists wording from positioning copy.
update public.sections
set body_en = replace(body_en, 'Three specialists, one direction.', 'One team, clear specialties, one direction.'),
    body_ar = replace(body_ar, 'ثلاثة متخصصين، اتجاه واحد.', 'فريق واحد، تخصصات واضحة، اتجاه واحد.')
where key = 'positioning';

-- Articles are published under the Trio Vibe name. Guarded: author_id and
-- founders were dropped by 202612150001_live_state_alignment.sql, so the
-- unguarded statements errored on current live.
do $$
begin
  if exists (select 1 from information_schema.columns
             where table_schema = 'public' and table_name = 'articles'
               and column_name = 'author_id') then
    execute 'update public.articles set author_id = null where author_id is not null';
  end if;
  if to_regclass('public.founders') is not null then
    execute 'delete from public.founders';
  end if;
end $$;

-- Remove founder portrait media rows. Storage objects can be deleted
-- separately from the media bucket if desired.
delete from public.media
where section = 'founder'
   or storage_path ilike '%trio-vibe-founder-%';
