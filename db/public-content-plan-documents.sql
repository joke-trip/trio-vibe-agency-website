-- Content-plan PDFs are public downloads: stable public URLs, no expiry.
-- Keep write access editor+MFA only; public read is object read, not admin.
update storage.buckets set public = true where id = 'documents';
drop policy if exists "Public reads content plan documents" on storage.objects;
create policy "Public reads content plan documents"
on storage.objects for select to anon, authenticated
using (bucket_id = 'documents');
