# Migrations — rebuild order

Filenames sort lexicographically, but a rebuild from zero must NOT run
them in filename order: `202612130001`/`202612130002` reference tables
and `private.is_editor()` created by the `2026121301xxxx` base set.
Renaming applied migrations would break the live migration history,
so the order is documented here instead. Every file is idempotent.

Rebuild from zero, in this order:

1. `20261213010009_*` — base schema, admin_users, is_admin/is_editor
2. `20261213010058_*` — move helpers to `private` schema
3. `20261213010140_*` — admin_users policies
4. `20261213010921_*` — publishing-role trigger
5. `20261213011942_*` — is_admin/is_editor require aal2
6. `202612130001_review_fixes.sql` — buckets, contact fields, services
7. `202612130002_home_review_fixes.sql` — home data fixes
8. `20261214063136_*`, `20261214063629_*` — contact columns/validation
9. `202612150001_live_state_alignment.sql` — live-state alignment
10. `202612160001_contact_security_admin_grants.sql` — grants/security
11. `202612160002_admin_email_verified.sql` — verified-email admin match
    (read its owner-lockout check before applying to live)
12. `202612160003_admin_bind_user_id.sql` — bind admin user_id from
    confirmed auth accounts; drop the user_metadata email branch
13. `202612160004_grants_site_settings.sql` — site_settings public
    keys only (brand/contact/seo/analytics); broad grants narrowed
14. `202612160005_media_brand_columns.sql` — media.brand_* grouping
    columns (was db/brand-groups-columns.sql, manual-only)
15. `202612170001_backend_atomicity_pricing_redirects.sql` — pricing
    detail columns + short-URL redirect seed (were manual-only in
    db/) and the atomic admin RPCs (article relations, reorder).
    Written 2026-12-17; live application must be verified, not assumed.

Then seed with `db/seed.sql` if needed. The `db/*.sql` files are
manual one-offs already folded into the migrations above where noted;
do not re-apply them blindly on a rebuilt database. Still manual-only
(no migration): `db/about-us-cleanup.sql` section copy/media cleanup.
Everything else in db/ is superseded or encoded above — each file's
STATUS header says which, as of 2026-12-17.
