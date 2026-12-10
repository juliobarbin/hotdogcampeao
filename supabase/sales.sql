-- Hot Dog Campeão — vendas, itens, fechamento do dia
-- Rodar no SQL Editor (ou via CLI) após o schema base

-- ---------------------------------------------------------------------------
-- Pedidos
-- ---------------------------------------------------------------------------

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  business_date date not null default ((timezone('America/Recife', now()))::date),
  status text not null default 'pending'
    check (status in ('pending', 'confirmed', 'cancelled')),
  customer_name text not null,
  phone text not null,
  fulfillment text not null default 'delivery'
    check (fulfillment in ('delivery', 'pickup')),
  address text,
  reference_point text,
  payment_method text not null default 'pix'
    check (payment_method in ('pix', 'dinheiro', 'cartao')),
  notes text,
  subtotal numeric(10,2) not null default 0,
  source text not null default 'site',
  created_at timestamptz default now(),
  confirmed_at timestamptz,
  cancelled_at timestamptz
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name text not null,
  unit_price numeric(10,2) not null,
  qty integer not null check (qty > 0),
  line_total numeric(10,2) not null
);

create index if not exists orders_business_date_idx on public.orders (business_date);
create index if not exists orders_status_idx on public.orders (status);
create index if not exists order_items_order_id_idx on public.order_items (order_id);

-- ---------------------------------------------------------------------------
-- Fechamento do dia
-- ---------------------------------------------------------------------------

create table if not exists public.day_closings (
  id uuid primary key default gen_random_uuid(),
  business_date date not null unique,
  closed_at timestamptz not null default now(),
  closed_by uuid references auth.users(id) on delete set null,
  order_count integer not null default 0,
  total_amount numeric(10,2) not null default 0,
  payment_breakdown jsonb not null default '{}'::jsonb,
  top_products jsonb not null default '[]'::jsonb,
  notes text
);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.day_closings enable row level security;

drop policy if exists "admin read orders" on public.orders;
create policy "admin read orders" on public.orders
  for select to authenticated using (true);

drop policy if exists "admin insert orders" on public.orders;
create policy "admin insert orders" on public.orders
  for insert to authenticated with check (true);

drop policy if exists "admin update orders" on public.orders;
create policy "admin update orders" on public.orders
  for update to authenticated using (true) with check (true);

drop policy if exists "admin delete orders" on public.orders;
create policy "admin delete orders" on public.orders
  for delete to authenticated using (true);

drop policy if exists "admin read order_items" on public.order_items;
create policy "admin read order_items" on public.order_items
  for select to authenticated using (true);

drop policy if exists "admin write order_items" on public.order_items;
create policy "admin write order_items" on public.order_items
  for all to authenticated using (true) with check (true);

drop policy if exists "admin read day_closings" on public.day_closings;
create policy "admin read day_closings" on public.day_closings
  for select to authenticated using (true);

drop policy if exists "admin write day_closings" on public.day_closings;
create policy "admin write day_closings" on public.day_closings
  for all to authenticated using (true) with check (true);

-- ---------------------------------------------------------------------------
-- RPC: criar pedido pelo site (anon) — security definer
-- ---------------------------------------------------------------------------

create or replace function public.create_storefront_order(
  p_customer_name text,
  p_phone text,
  p_fulfillment text,
  p_address text,
  p_reference text,
  p_payment text,
  p_notes text,
  p_items jsonb
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_item jsonb;
  v_qty int;
  v_price numeric(10,2);
  v_line numeric(10,2);
begin
  if p_customer_name is null or length(trim(p_customer_name)) < 2 then
    raise exception 'Nome inválido';
  end if;
  if p_phone is null or length(trim(p_phone)) < 8 then
    raise exception 'Telefone inválido';
  end if;
  if p_fulfillment not in ('delivery', 'pickup') then
    raise exception 'Modalidade inválida';
  end if;
  if p_payment not in ('pix', 'dinheiro', 'cartao') then
    raise exception 'Pagamento inválido';
  end if;
  if p_items is null or jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Pedido sem itens';
  end if;
  if p_fulfillment = 'delivery' and (p_address is null or length(trim(p_address)) < 5) then
    raise exception 'Endereço obrigatório para entrega';
  end if;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item->>'qty')::int, 1));
    v_price := coalesce((v_item->>'unit_price')::numeric, 0);
    v_subtotal := v_subtotal + (v_qty * v_price);
  end loop;

  insert into public.orders (
    customer_name, phone, fulfillment, address, reference_point,
    payment_method, notes, subtotal, status, source
  ) values (
    trim(p_customer_name),
    trim(p_phone),
    p_fulfillment,
    nullif(trim(coalesce(p_address, '')), ''),
    nullif(trim(coalesce(p_reference, '')), ''),
    p_payment,
    nullif(trim(coalesce(p_notes, '')), ''),
    v_subtotal,
    'pending',
    'site'
  )
  returning id into v_order_id;

  for v_item in select * from jsonb_array_elements(p_items)
  loop
    v_qty := greatest(1, coalesce((v_item->>'qty')::int, 1));
    v_price := coalesce((v_item->>'unit_price')::numeric, 0);
    v_line := v_qty * v_price;
    insert into public.order_items (
      order_id, product_id, product_name, unit_price, qty, line_total
    ) values (
      v_order_id,
      nullif(v_item->>'product_id', '')::uuid,
      coalesce(nullif(trim(v_item->>'name'), ''), 'Item'),
      v_price,
      v_qty,
      v_line
    );
  end loop;

  return v_order_id;
end;
$$;

revoke all on function public.create_storefront_order from public;
grant execute on function public.create_storefront_order to anon, authenticated;
