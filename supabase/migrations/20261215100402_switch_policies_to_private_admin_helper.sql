alter policy "CMS admins can insert portfolio content"
  on public.portfolio_content
  with check ((select private.is_cms_admin()));

alter policy "CMS admins can update portfolio content"
  on public.portfolio_content
  using ((select private.is_cms_admin()))
  with check ((select private.is_cms_admin()));

alter policy "CMS admins can upload portfolio media"
  on storage.objects
  with check (bucket_id = 'portfolio-media' and (select private.is_cms_admin()));

alter policy "CMS admins can update portfolio media"
  on storage.objects
  using (bucket_id = 'portfolio-media' and (select private.is_cms_admin()))
  with check (bucket_id = 'portfolio-media' and (select private.is_cms_admin()));

alter policy "CMS admins can delete portfolio media"
  on storage.objects
  using (bucket_id = 'portfolio-media' and (select private.is_cms_admin()));

revoke all on function public.is_cms_admin() from public, anon, authenticated;
