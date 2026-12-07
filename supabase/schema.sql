-- =============================================================================
-- TEC-MEC H.R. - Esquema Supabase (2 Roles: Usuario público y Administrador)
-- =============================================================================
-- Incluye:
-- 1. Tabla `trabajos` (Trabajos Realizados: título, info, fotos y videos Drive)
-- 2. Tabla `servicios` (Servicios categorizados editables por el Admin)
-- 3. Tabla `experiencia_items` (Instalaciones/Proyectos y Experiencia Técnica)
-- =============================================================================

create extension if not exists pgcrypto;

-- Trigger helper para updated_at
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- -----------------------------------------------------------------------------
-- 1. TABLA: trabajos
-- -----------------------------------------------------------------------------
create table if not exists public.trabajos (
  id uuid primary key default gen_random_uuid(),
  titulo text not null,
  descripcion text not null,
  categoria text not null default 'General',
  ubicacion text,
  fecha_trabajo date,
  fotos jsonb not null default '[]'::jsonb,
  videos jsonb not null default '[]'::jsonb,
  publicado boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_trabajos_updated_at on public.trabajos;
create trigger trg_trabajos_updated_at
before update on public.trabajos
for each row
execute function public.set_updated_at();

alter table public.trabajos enable row level security;

drop policy if exists "Lectura publica de trabajos publicados" on public.trabajos;
drop policy if exists "Lectura total para administrador" on public.trabajos;
drop policy if exists "Insercion solo administrador" on public.trabajos;
drop policy if exists "Actualizacion solo administrador" on public.trabajos;
drop policy if exists "Eliminacion solo administrador" on public.trabajos;

create policy "Lectura publica de trabajos publicados"
on public.trabajos for select to anon using (publicado = true);

create policy "Lectura total para administrador"
on public.trabajos for select to authenticated using (true);

create policy "Insercion solo administrador"
on public.trabajos for insert to authenticated with check (true);

create policy "Actualizacion solo administrador"
on public.trabajos for update to authenticated using (true) with check (true);

create policy "Eliminacion solo administrador"
on public.trabajos for delete to authenticated using (true);

-- -----------------------------------------------------------------------------
-- 2. TABLA: servicios (Categorizados y editables por el Administrador)
-- -----------------------------------------------------------------------------
create table if not exists public.servicios (
  id uuid primary key default gen_random_uuid(),
  categoria text not null,
  titulo text not null,
  resumen text not null,
  items_titulo text not null default 'Actividades principales',
  items jsonb not null default '[]'::jsonb,
  nota_titulo text,
  nota_texto text,
  imagen_url text,
  orden int not null default 0,
  publicado boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_servicios_updated_at on public.servicios;
create trigger trg_servicios_updated_at
before update on public.servicios
for each row
execute function public.set_updated_at();

alter table public.servicios enable row level security;

drop policy if exists "Lectura publica de servicios" on public.servicios;
drop policy if exists "Lectura admin de servicios" on public.servicios;
drop policy if exists "Insercion admin de servicios" on public.servicios;
drop policy if exists "Actualizacion admin de servicios" on public.servicios;
drop policy if exists "Eliminacion admin de servicios" on public.servicios;

create policy "Lectura publica de servicios"
on public.servicios for select to anon using (publicado = true);

create policy "Lectura admin de servicios"
on public.servicios for select to authenticated using (true);

create policy "Insercion admin de servicios"
on public.servicios for insert to authenticated with check (true);

create policy "Actualizacion admin de servicios"
on public.servicios for update to authenticated using (true) with check (true);

create policy "Eliminacion admin de servicios"
on public.servicios for delete to authenticated using (true);

-- -----------------------------------------------------------------------------
-- 3. TABLA: experiencia_items (Instalaciones/proyectos y Experiencia técnica)
-- -----------------------------------------------------------------------------
create table if not exists public.experiencia_items (
  id uuid primary key default gen_random_uuid(),
  tipo text not null check (tipo in ('instalacion', 'experiencia')),
  texto text not null,
  orden int not null default 0,
  publicado boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.experiencia_items enable row level security;

drop policy if exists "Lectura publica de experiencia" on public.experiencia_items;
drop policy if exists "Lectura admin de experiencia" on public.experiencia_items;
drop policy if exists "Insercion admin de experiencia" on public.experiencia_items;
drop policy if exists "Actualizacion admin de experiencia" on public.experiencia_items;
drop policy if exists "Eliminacion admin de experiencia" on public.experiencia_items;

create policy "Lectura publica de experiencia"
on public.experiencia_items for select to anon using (publicado = true);

create policy "Lectura admin de experiencia"
on public.experiencia_items for select to authenticated using (true);

create policy "Insercion admin de experiencia"
on public.experiencia_items for insert to authenticated with check (true);

create policy "Actualizacion admin de experiencia"
on public.experiencia_items for update to authenticated using (true) with check (true);

create policy "Eliminacion admin de experiencia"
on public.experiencia_items for delete to authenticated using (true);
