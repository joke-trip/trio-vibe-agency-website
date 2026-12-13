create or replace function private.enforce_publishing_role() returns trigger language plpgsql security definer set search_path = public, private as $$
begin
  if new.status = 'published' and (tg_op='INSERT' or old.status is distinct from new.status) and (select auth.uid()) is not null and not private.is_admin() then
    raise exception 'Only admins can publish';
  end if;
  return new;
end $$;
revoke execute on function private.enforce_publishing_role() from public, anon, authenticated;
grant execute on function private.enforce_publishing_role() to service_role;