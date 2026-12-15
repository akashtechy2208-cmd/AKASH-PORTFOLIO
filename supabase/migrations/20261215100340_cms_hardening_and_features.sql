-- 1. Move security-definer admin check out of the exposed public schema
create schema if not exists private;
revoke all on schema private from public, anon;
grant usage on schema private to authenticated, service_role;

create or replace function private.is_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cms_admins
    where user_id = (select auth.uid())
  );
$$;

revoke all on function private.is_cms_admin() from public, anon;
grant execute on function private.is_cms_admin() to authenticated, service_role;

-- 2. Allow authenticated users to verify their own admin row
revoke all on public.cms_admins from public, anon, authenticated;
grant select on public.cms_admins to authenticated;

create policy "CMS admins can verify own status"
  on public.cms_admins
  for select
  to authenticated
  using ((select auth.uid()) = user_id);

-- 3. Auto-update updated_at on portfolio_content
create or replace function public.touch_portfolio_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create or replace trigger portfolio_content_set_updated_at
  before insert or update on public.portfolio_content
  for each row
  execute function public.touch_portfolio_updated_at();

-- 4. Track CMS publish revision history for rollback
create table if not exists public.portfolio_revisions (
  id bigint generated always as identity primary key,
  content jsonb not null,
  published_by uuid references auth.users (id) on delete set null,
  published_at timestamptz not null default now()
);

create index if not exists portfolio_revisions_published_at_idx
  on public.portfolio_revisions (published_at desc);

create index if not exists portfolio_revisions_published_by_idx
  on public.portfolio_revisions (published_by);

alter table public.portfolio_revisions enable row level security;
revoke all on public.portfolio_revisions from public, anon, authenticated;
grant select, insert, delete on public.portfolio_revisions to authenticated;

create policy "CMS admins can read revisions"
  on public.portfolio_revisions
  for select
  to authenticated
  using ((select private.is_cms_admin()));

create policy "CMS admins can insert revisions"
  on public.portfolio_revisions
  for insert
  to authenticated
  with check ((select private.is_cms_admin()));

create policy "CMS admins can delete revisions"
  on public.portfolio_revisions
  for delete
  to authenticated
  using ((select private.is_cms_admin()));

create or replace function public.record_portfolio_revision()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.portfolio_revisions (content, published_by, published_at)
  values (new.content, auth.uid(), new.updated_at);
  return new;
end;
$$;

create or replace trigger portfolio_content_record_revision
  after insert or update on public.portfolio_content
  for each row
  execute function public.record_portfolio_revision();

-- 5. Store visitor contact inquiries securely with admin-only read/manage
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) between 1 and 120),
  email text not null check (char_length(trim(email)) between 3 and 254 and position('@' in email) > 1),
  subject text not null check (char_length(trim(subject)) between 1 and 200),
  message text not null check (char_length(trim(message)) between 1 and 5000),
  status text not null default 'unread' check (status in ('unread', 'read', 'archived')),
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_status_created_idx
  on public.contact_messages (status, created_at desc);

alter table public.contact_messages enable row level security;
revoke all on public.contact_messages from public, anon, authenticated;
grant insert on public.contact_messages to anon, authenticated;
grant select, update, delete on public.contact_messages to authenticated;

create or replace function public.normalize_contact_message()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.name := trim(new.name);
  new.email := trim(new.email);
  new.subject := trim(new.subject);
  new.message := trim(new.message);
  new.status := 'unread';
  new.created_at := now();
  return new;
end;
$$;

create or replace trigger contact_messages_normalize_insert
  before insert on public.contact_messages
  for each row
  execute function public.normalize_contact_message();

create policy "Anyone can submit a contact message"
  on public.contact_messages
  for insert
  to anon, authenticated
  with check (status = 'unread');

create policy "CMS admins can read contact messages"
  on public.contact_messages
  for select
  to authenticated
  using ((select private.is_cms_admin()));

create policy "CMS admins can update contact messages"
  on public.contact_messages
  for update
  to authenticated
  using ((select private.is_cms_admin()))
  with check ((select private.is_cms_admin()));

create policy "CMS admins can delete contact messages"
  on public.contact_messages
  for delete
  to authenticated
  using ((select private.is_cms_admin()));

-- 6. Tighten portfolio-media bucket limits
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'portfolio-media',
  'portfolio-media',
  true,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']
)
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;
