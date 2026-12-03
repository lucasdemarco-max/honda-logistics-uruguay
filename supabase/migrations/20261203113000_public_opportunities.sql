-- Public offers are catalog data. Customer-case details remain private.
create table if not exists public.opportunity_import_runs (
  id uuid primary key default gen_random_uuid(),
  source_name text not null,
  active boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index if not exists one_active_opportunity_import
  on public.opportunity_import_runs ((active)) where active;

create table if not exists public.opportunity_parts (
  id bigint generated always as identity primary key,
  import_id uuid not null references public.opportunity_import_runs(id) on delete cascade,
  row_number integer not null,
  platform text not null,
  platform_key text not null,
  model_year text not null default '',
  part_number text,
  sku text not null,
  description text not null default '',
  module text not null,
  base_price numeric(14,2),
  discount_pct numeric(6,2),
  final_price numeric(14,2),
  stock integer not null default 0,
  unique(import_id, row_number)
);
create index if not exists opportunity_platform_module_idx on public.opportunity_parts(platform_key, module);

alter table public.opportunity_import_runs enable row level security;
alter table public.opportunity_parts enable row level security;
revoke all on public.opportunity_import_runs from anon, authenticated;
revoke all on public.opportunity_parts from anon, authenticated;
grant select on public.opportunity_import_runs to anon, authenticated;
grant select on public.opportunity_parts to anon, authenticated;
drop policy if exists "Read active public opportunity imports" on public.opportunity_import_runs;
create policy "Read active public opportunity imports"
  on public.opportunity_import_runs for select to anon, authenticated using (active);
drop policy if exists "Read active public opportunity products" on public.opportunity_parts;
create policy "Read active public opportunity products"
  on public.opportunity_parts for select to anon, authenticated
  using (exists (select 1 from public.opportunity_import_runs r where r.id=import_id and r.active));

create or replace function public.start_opportunity_import(_source_name text)
returns uuid language plpgsql security definer set search_path=''
as $$
declare batch uuid;
begin
  if not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'Acceso administrativo requerido';
  end if;
  if length(trim(coalesce(_source_name,''))) < 5 then raise exception 'Nombre de fuente requerido'; end if;
  insert into public.opportunity_import_runs(source_name) values(_source_name) returning id into batch;
  return batch;
end $$;

create or replace function public.add_opportunity_import_rows(_batch uuid,_rows jsonb)
returns integer language plpgsql security definer set search_path=''
as $$
declare n integer;
begin
  if not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'Acceso administrativo requerido';
  end if;
  if not exists(select 1 from public.opportunity_import_runs where id=_batch and not active) then
    raise exception 'Importación inexistente o ya finalizada';
  end if;
  if jsonb_typeof(_rows) is distinct from 'array' or jsonb_array_length(_rows)>100 then
    raise exception 'Lote inválido (máximo 100 filas)';
  end if;
  insert into public.opportunity_parts(
    import_id,row_number,platform,platform_key,model_year,part_number,sku,description,module,
    base_price,discount_pct,final_price,stock
  )
  select
    _batch, (j->>'row_number')::integer,
    left(j->>'platform',120),left(j->>'platform_key',120),
    left(coalesce(j->>'model_year',''),120),nullif(j->>'part_number',''),
    left(j->>'sku',100),coalesce(j->>'description',''),left(j->>'module',180),
    nullif(j->>'base_price','')::numeric,
    nullif(j->>'discount_pct','')::numeric,
    nullif(j->>'final_price','')::numeric,
    greatest(0,coalesce((j->>'stock')::integer,0))
  from jsonb_array_elements(_rows) as e(j)
  on conflict(import_id,row_number) do update set
    platform=excluded.platform,platform_key=excluded.platform_key,model_year=excluded.model_year,
    part_number=excluded.part_number,sku=excluded.sku,description=excluded.description,module=excluded.module,
    base_price=excluded.base_price,discount_pct=excluded.discount_pct,final_price=excluded.final_price,stock=excluded.stock;
  get diagnostics n = row_count;
  return n;
end $$;

create or replace function public.finish_opportunity_import(_batch uuid)
returns integer language plpgsql security definer set search_path=''
as $$
declare count_rows integer;
begin
  if not public.has_role(auth.uid(), 'admin'::public.app_role) then
    raise exception 'Acceso administrativo requerido';
  end if;
  select count(*) into count_rows from public.opportunity_parts where import_id=_batch;
  if count_rows=0 then raise exception 'Importación vacía'; end if;
  update public.opportunity_import_runs set active=false where active;
  update public.opportunity_import_runs set active=true where id=_batch;
  return count_rows;
end $$;

create or replace function public.public_opportunity_facets()
returns jsonb language sql stable security invoker set search_path=''
as $$
  select coalesce(jsonb_agg(to_jsonb(x) order by x.platform_key,x.module), '[]'::jsonb)
  from (
    select p.platform_key, min(p.platform) as platform, p.module, count(*)::integer as total
    from public.opportunity_parts p
    group by p.platform_key,p.module
  ) x
$$;

create or replace function public.public_opportunity_products(
  _platform text,_module text,_offset integer default 0,_limit integer default 60)
returns jsonb language sql stable security invoker set search_path=''
as $$
  select jsonb_build_object(
    'total', (select count(*) from public.opportunity_parts p
                where p.platform_key=_platform and p.module=_module),
    'items', (select coalesce(jsonb_agg(to_jsonb(x) order by x.sku),'[]'::jsonb)
      from (select p.platform,p.platform_key,p.model_year,p.part_number,p.sku,p.description,p.module,
                   p.base_price,p.discount_pct,p.final_price,p.stock
            from public.opportunity_parts p
            where p.platform_key=_platform and p.module=_module
            order by p.sku
            offset greatest(0,_offset) limit least(100,greatest(1,_limit))) x)
  )
$$;

revoke all on function public.start_opportunity_import(text) from public;
revoke all on function public.add_opportunity_import_rows(uuid,jsonb) from public;
revoke all on function public.finish_opportunity_import(uuid) from public;
grant execute on function public.start_opportunity_import(text) to authenticated;
grant execute on function public.add_opportunity_import_rows(uuid,jsonb) to authenticated;
grant execute on function public.finish_opportunity_import(uuid) to authenticated;
grant execute on function public.public_opportunity_facets() to anon,authenticated;
grant execute on function public.public_opportunity_products(text,text,integer,integer) to anon,authenticated;
