-- STATUS 2026-12-17: ENCODED in supabase/migrations/202612170001_backend_atomicity_pricing_redirects.sql
-- (insert-missing seed; live application unverified). The code copy in
-- src/lib/short-redirects.ts serves these regardless of DB rows.
-- Short menu URLs -> English canonical routes (301). Idempotent.
insert into public.redirects (old_path,new_path,status_code,sort_order,visible) values
('/about','/en/about',301,10,true),
('/contact','/en/contact',301,11,true),
('/insights','/en/insights',301,12,true),
('/pricing','/en/pricing',301,13,true),
('/privacy','/en/privacy',301,14,true),
('/services','/en/services',301,15,true),
('/terms','/en/terms',301,16,true),
('/work','/en/work',301,17,true)
on conflict (old_path) do update
set new_path=excluded.new_path,status_code=excluded.status_code,sort_order=excluded.sort_order,visible=true;
