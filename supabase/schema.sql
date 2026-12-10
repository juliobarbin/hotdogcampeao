-- Hot Dog Campeão — schema + RLS + Storage + seed
-- Rodar no SQL Editor do Supabase (projeto > SQL > New query)

create extension if not exists "pgcrypto";

-- ---------------------------------------------------------------------------
-- Tabelas
-- ---------------------------------------------------------------------------

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  "order" integer not null default 0,
  created_at timestamptz default now()
);

create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  category_id uuid references public.categories(id) on delete cascade,
  name text not null,
  description text,
  price numeric(10,2) not null,
  image_url text,
  active boolean not null default true,
  "order" integer not null default 0,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create index if not exists products_category_id_idx on public.products (category_id);
create index if not exists products_active_order_idx on public.products (active, "order");
create index if not exists categories_order_idx on public.categories ("order");

-- Mantém updated_at sincronizado em updates
create or replace function public.set_products_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists products_set_updated_at on public.products;
create trigger products_set_updated_at
  before update on public.products
  for each row
  execute function public.set_products_updated_at();

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.categories enable row level security;
alter table public.products enable row level security;

drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories
  for select using (true);

-- Leitura pública de todas as linhas: o cardápio filtra active no app.
-- Precisa ver active true↔false no Realtime pra sumir/voltar sem F5.
drop policy if exists "public read active products" on public.products;
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products
  for select using (true);

-- Admin autenticado: leitura total (inclui inativos) + escrita
drop policy if exists "admin read all products" on public.products;
create policy "admin read all products" on public.products
  for select
  to authenticated
  using (true);

drop policy if exists "admin insert products" on public.products;
create policy "admin insert products" on public.products
  for insert
  to authenticated
  with check (true);

drop policy if exists "admin update products" on public.products;
create policy "admin update products" on public.products
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin delete products" on public.products;
create policy "admin delete products" on public.products
  for delete
  to authenticated
  using (true);

drop policy if exists "admin insert categories" on public.categories;
create policy "admin insert categories" on public.categories
  for insert
  to authenticated
  with check (true);

drop policy if exists "admin update categories" on public.categories;
create policy "admin update categories" on public.categories
  for update
  to authenticated
  using (true)
  with check (true);

drop policy if exists "admin delete categories" on public.categories;
create policy "admin delete categories" on public.categories
  for delete
  to authenticated
  using (true);

-- ---------------------------------------------------------------------------
-- Storage: bucket product-images
-- ---------------------------------------------------------------------------

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
on conflict (id) do update set public = true;

drop policy if exists "public read product images" on storage.objects;
create policy "public read product images" on storage.objects
  for select
  using (bucket_id = 'product-images');

drop policy if exists "admin upload product images" on storage.objects;
create policy "admin upload product images" on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "admin update product images" on storage.objects;
create policy "admin update product images" on storage.objects
  for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "admin delete product images" on storage.objects;
create policy "admin delete product images" on storage.objects
  for delete
  to authenticated
  using (bucket_id = 'product-images');

-- ---------------------------------------------------------------------------
-- Seed (idempotente: só popula se as tabelas estiverem vazias)
-- ---------------------------------------------------------------------------

do $$
declare
  cat_campeoes uuid;
  cat_simples uuid;
  cat_pasteis uuid;
  cat_bebidas uuid;
begin
  if exists (select 1 from public.categories limit 1) then
    raise notice 'Seed ignorado: categories já possui dados.';
    return;
  end if;

  insert into public.categories (id, name, "order")
  values (gen_random_uuid(), 'Hot Dogs Campeões', 1)
  returning id into cat_campeoes;

  insert into public.categories (id, name, "order")
  values (gen_random_uuid(), 'Dogs Simples', 2)
  returning id into cat_simples;

  insert into public.categories (id, name, "order")
  values (gen_random_uuid(), 'Pastéis', 3)
  returning id into cat_pasteis;

  insert into public.categories (id, name, "order")
  values (gen_random_uuid(), 'Bebidas', 4)
  returning id into cat_bebidas;

  -- Hot Dogs Campeões
  insert into public.products (category_id, name, description, price, "order", active) values
    (cat_campeoes, 'BI Campeão', '2 pães, 2 salsichas, frango, calabresa, cheddar, catupiry, 4 queijos, bacon, batata palha, vinagrete e maionese', 40.00, 1, true),
    (cat_campeoes, 'Campeão', 'Frango, calabresa, cheddar, bacon, catupiry, 4 queijos, salsicha, batata palha, vinagrete e maionese', 25.00, 2, true),
    (cat_campeoes, 'Calabresa e Catupiry', 'Calabresa, catupiry, salsicha, batata palha, vinagrete e maionese', 22.00, 3, true),
    (cat_campeoes, 'Carne de Sol e Cheddar', 'Carne de sol, cheddar, salsicha, batata palha, vinagrete e maionese', 22.50, 4, true),
    (cat_campeoes, 'Carne de Sol / 4 Queijos', 'Carne de sol, 4 queijos, salsicha, batata palha, vinagrete e maionese', 22.00, 5, true),
    (cat_campeoes, 'Lombo / 4 Queijos', 'Lombo, 4 queijos, salsicha, batata palha, vinagrete e maionese', 22.00, 6, true),
    (cat_campeoes, 'Frango/Bacon', 'Frango, bacon, salsicha, batata palha, vinagrete e maionese', 22.00, 7, true);

  -- Dogs Simples
  insert into public.products (category_id, name, description, price, "order", active) values
    (cat_simples, 'Carne de Sol', 'Carne de sol, salsicha, batata palha, vinagrete, ketchup e maionese', 20.00, 1, true),
    (cat_simples, 'Dog Bacon', 'Bacon, salsicha, batata palha, vinagrete, ketchup e maionese', 20.00, 2, true),
    (cat_simples, 'Dog Frango', 'Frango, salsicha, batata palha, vinagrete, ketchup e maionese', 20.00, 3, true),
    (cat_simples, 'Dog Charque', 'Charque, salsicha, batata palha, vinagrete, ketchup e maionese', 20.00, 4, true),
    (cat_simples, 'Dog Lombo', 'Lombo, salsicha, batata palha, vinagrete, ketchup e maionese', 20.00, 5, true);

  -- Pastéis
  insert into public.products (category_id, name, description, price, "order", active) values
    (cat_pasteis, 'Carne', null, 8.00, 1, true),
    (cat_pasteis, 'Carne com Queijo', null, 10.00, 2, true),
    (cat_pasteis, 'Carne com Cheddar', null, 10.00, 3, true),
    (cat_pasteis, 'Carne com Catupiry', null, 10.00, 4, true),
    (cat_pasteis, 'Frango', null, 8.00, 5, true),
    (cat_pasteis, 'Frango com Queijo', null, 10.00, 6, true),
    (cat_pasteis, 'Frango com Cheddar', null, 10.00, 7, true),
    (cat_pasteis, 'Frango com Catupiry', null, 10.00, 8, true),
    (cat_pasteis, 'Queijo', null, 8.00, 9, true),
    (cat_pasteis, 'Queijo com Presunto', null, 10.00, 10, true);

  -- Bebidas (500ml inativo até confirmar preço com o cliente)
  insert into public.products (category_id, name, description, price, "order", active) values
    (cat_bebidas, 'Refrigerante Lata', null, 7.00, 1, true),
    (cat_bebidas, 'Refrigerante 500ml', 'Preço a confirmar com o cliente', 0.00, 2, false),
    (cat_bebidas, 'Refrigerante 1L', null, 10.00, 3, true),
    (cat_bebidas, 'Sucos diversos', null, 6.00, 4, true),
    (cat_bebidas, 'Água Mineral', null, 3.00, 5, true);
end $$;
