-- STATUS 2026-12-17: SUPERSEDED — founders/author_id/bucket flags by
-- 202612150001_live_state_alignment.sql, the redirect rows by
-- 202612170001_backend_atomicity_pricing_redirects.sql. Kept for history.
-- Record live state verified 2026-12-15 so rebuilds match production.
-- Idempotent; does not recreate founders or widen access.
alter table public.articles drop column if exists author_id;
drop table if exists public.founders;
update storage.buckets set public = true where id = 'media';
update storage.buckets set public = false where id = 'documents';
insert into public.redirects (old_path,new_path,status_code,sort_order,visible) values
('/ar/marketing-agency-egypt','/ar/markets/egypt',301,20,true),
('/en/marketing-agency-egypt','/en/markets/egypt',301,21,true),
('/ar/insights/marketing-strategy','/ar/insights/category/e-marketing-tips',301,22,true),
('/en/insights/marketing-strategy','/en/insights/category/e-marketing-tips',301,23,true)
on conflict (old_path) do update set new_path=excluded.new_path,status_code=301,visible=true;
