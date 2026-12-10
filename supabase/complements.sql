-- Complementos do cardápio (extras no Adicionar)
-- Rodar após schema.sql

alter table public.products
  add column if not exists allows_complements boolean not null default false;

alter table public.products
  add column if not exists max_complements integer not null default 2;

create table if not exists public.complements (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  price numeric(10,2) not null default 0,
  active boolean not null default true,
  "order" integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists complements_active_order_idx
  on public.complements (active, "order");

create or replace function public.set_complements_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists complements_set_updated_at on public.complements;
create trigger complements_set_updated_at
  before update on public.complements
  for each row
  execute function public.set_complements_updated_at();

alter table public.complements enable row level security;

drop policy if exists "public read complements" on public.complements;
create policy "public read complements" on public.complements
  for select using (true);

drop policy if exists "admin write complements" on public.complements;
create policy "admin write complements" on public.complements
  for all to authenticated
  using (true)
  with check (true);

-- Hot dogs (não pastéis/bebidas) liberam complemento
update public.products p
set allows_complements = true,
    max_complements = 2
from public.categories c
where p.category_id = c.id
  and c.name in ('Hot Dogs Campeões', 'Dogs Simples');

-- Seed (só se vazio)
insert into public.complements (name, price, "order", active)
select * from (values
  ('Frango', 2.00, 1, true),
  ('Lombo', 2.00, 2, true),
  ('Charque', 2.00, 3, true),
  ('Carne de Sol', 3.00, 4, true),
  ('Bacon', 2.00, 5, true),
  ('4 Queijos', 2.00, 6, true),
  ('Calabresa', 2.00, 7, true),
  ('Cheddar', 2.00, 8, true),
  ('Catupiry', 2.00, 9, true)
) as v(name, price, "order", active)
where not exists (select 1 from public.complements limit 1);

do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'complements'
  ) then
    alter publication supabase_realtime add table public.complements;
  end if;
end $$;
