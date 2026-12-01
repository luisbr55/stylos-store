-- Admins
create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create function is_admin() returns boolean
language sql security definer stable set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid())
$$;

-- Productos
create table productos (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  nombre text not null,
  descripcion text,
  publico text not null check (publico in ('hombre','mujer','ninos')),
  tipo text not null check (tipo in ('ropa','perfume','bolso')),
  precio numeric(10,2) not null check (precio > 0),
  precio_promocion numeric(10,2)
    check (precio_promocion is null or (precio_promocion > 0 and precio_promocion < precio)),
  activo boolean not null default true,
  created_at timestamptz not null default now()
);
create index productos_publico_tipo_idx on productos (publico, tipo) where activo;

create table producto_variantes (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references productos(id) on delete cascade,
  color text,
  color_hex text,
  talla text,
  ml integer check (ml > 0),
  stock integer not null default 0 check (stock >= 0)
);
create unique index producto_variantes_unica_idx
  on producto_variantes (producto_id, coalesce(color,''), coalesce(talla,''), coalesce(ml,0));

create table producto_imagenes (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references productos(id) on delete cascade,
  path text not null,
  orden integer not null default 0
);

-- RLS
alter table admins enable row level security;
alter table productos enable row level security;
alter table producto_variantes enable row level security;
alter table producto_imagenes enable row level security;

create policy "admin ve su fila" on admins for select using (user_id = auth.uid());

create policy "ver productos activos" on productos for select
  using (activo = true or is_admin());
create policy "admins gestionan productos" on productos for all
  using (is_admin()) with check (is_admin());

create policy "ver variantes de productos activos" on producto_variantes for select
  using (is_admin() or exists (
    select 1 from productos p where p.id = producto_id and p.activo));
create policy "admins gestionan variantes" on producto_variantes for all
  using (is_admin()) with check (is_admin());

create policy "ver imagenes de productos activos" on producto_imagenes for select
  using (is_admin() or exists (
    select 1 from productos p where p.id = producto_id and p.activo));
create policy "admins gestionan imagenes" on producto_imagenes for all
  using (is_admin()) with check (is_admin());

-- Storage
insert into storage.buckets (id, name, public)
values ('productos-imagenes', 'productos-imagenes', true)
on conflict (id) do nothing;

create policy "admins suben imagenes" on storage.objects for insert to authenticated
  with check (bucket_id = 'productos-imagenes' and is_admin());
create policy "admins editan imagenes" on storage.objects for update to authenticated
  using (bucket_id = 'productos-imagenes' and is_admin());
create policy "admins borran imagenes" on storage.objects for delete to authenticated
  using (bucket_id = 'productos-imagenes' and is_admin());