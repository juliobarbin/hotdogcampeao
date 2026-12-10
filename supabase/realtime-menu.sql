-- Live menu: anon precisa receber UPDATE de active (aberto/fechado)
-- e a tabela products precisa estar na publication do Realtime.

drop policy if exists "public read active products" on public.products;
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products
  for select using (true);

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'products'
  ) then
    alter publication supabase_realtime add table public.products;
  end if;
end $$;
