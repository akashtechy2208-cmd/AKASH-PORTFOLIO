create table if not exists public.cms_admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

alter table public.cms_admins enable row level security;
revoke all on public.cms_admins from anon, authenticated;

create or replace function public.is_cms_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.cms_admins
    where user_id = auth.uid()
  );
$$;

revoke all on function public.is_cms_admin() from public;
grant execute on function public.is_cms_admin() to authenticated;

create table if not exists public.portfolio_content (
  id text primary key check (id = 'site'),
  content jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.portfolio_content enable row level security;
grant select on public.portfolio_content to anon, authenticated;
grant insert, update on public.portfolio_content to authenticated;

drop policy if exists "Published portfolio content is readable" on public.portfolio_content;
create policy "Published portfolio content is readable"
  on public.portfolio_content
  for select
  to anon, authenticated
  using (true);

drop policy if exists "CMS admins can insert portfolio content" on public.portfolio_content;
create policy "CMS admins can insert portfolio content"
  on public.portfolio_content
  for insert
  to authenticated
  with check (public.is_cms_admin());

drop policy if exists "CMS admins can update portfolio content" on public.portfolio_content;
create policy "CMS admins can update portfolio content"
  on public.portfolio_content
  for update
  to authenticated
  using (public.is_cms_admin())
  with check (public.is_cms_admin());

insert into storage.buckets (id, name, public)
values ('portfolio-media', 'portfolio-media', true)
on conflict (id) do update set public = excluded.public;

drop policy if exists "Portfolio media is publicly readable" on storage.objects;
create policy "Portfolio media is publicly readable"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'portfolio-media');

drop policy if exists "CMS admins can upload portfolio media" on storage.objects;
create policy "CMS admins can upload portfolio media"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'portfolio-media' and public.is_cms_admin());

drop policy if exists "CMS admins can update portfolio media" on storage.objects;
create policy "CMS admins can update portfolio media"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_cms_admin())
  with check (bucket_id = 'portfolio-media' and public.is_cms_admin());

drop policy if exists "CMS admins can delete portfolio media" on storage.objects;
create policy "CMS admins can delete portfolio media"
  on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'portfolio-media' and public.is_cms_admin());
