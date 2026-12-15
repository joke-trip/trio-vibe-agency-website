# R2 migration worker

Copies Supabase Storage buckets (`media`, `documents`) into Cloudflare R2 buckets (`trio-vibe-media`, `trio-vibe-documents`) preserving object keys. Protected by `MIGRATE_TOKEN`; idempotent (skips objects with matching size). Delete this worker after migration completes.
