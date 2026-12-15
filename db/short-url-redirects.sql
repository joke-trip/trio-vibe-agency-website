-- STATUS 2026-12-15: MANUAL-ONLY — short-URL redirect rows exist in no migration.
-- A rebuild from migrations alone will NOT reproduce live until Lovable
-- encodes this as a migration. See docs/DB-AND-ASSETS.md.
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
