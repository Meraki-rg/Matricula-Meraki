-- ============================================================================================
-- Promociones: descuentos por temporada (San Valentín, del 10 al 18 de febrero, 25%)
--
--   · Las administradoras las crean, editan, apagan y vuelven a encender desde el panel.
--     Nadie las borra: así queda el historial.
--   · El público NO puede leer la tabla: solo llama a promocion_vigente(), que devuelve la
--     promoción activa hoy (hora de Costa Rica) o nada.
--   · No cambia nada de lo que ya existe: ni la tabla matriculas ni registrar_matricula().
-- ============================================================================================

create table public.promociones (
  id         uuid primary key default gen_random_uuid(),
  nombre     text not null check (char_length(trim(nombre)) between 2 and 80),
  mensaje    text not null check (char_length(trim(mensaje)) between 2 and 500),
  porcentaje integer not null check (porcentaje between 1 and 100),
  aplica_a   text not null check (aplica_a in ('matricula', 'mensualidad', 'ambas')),
  desde      date not null,
  hasta      date not null,
  apagada    boolean not null default false,
  creada_en  timestamptz not null default now(),
  creada_por uuid default auth.uid() references auth.users (id) on delete set null,

  constraint promociones_fechas_en_orden check (hasta >= desde),
  -- dos promociones encendidas no pueden tener ni un día en común ('[]' = ambas fechas incluidas)
  constraint promociones_sin_cruces
    exclude using gist (daterange(desde, hasta, '[]') with &&) where (not apagada)
);
comment on table public.promociones is 'Descuentos por temporada. El estado (programada, activa, terminada) sale de las fechas; solo "apagada" se guarda.';
comment on column public.promociones.mensaje is 'Lo que leen las familias.';
comment on column public.promociones.aplica_a is 'matricula, mensualidad (solo la primera) o ambas.';
comment on column public.promociones.hasta is 'Último día de la promoción (incluido).';

create index promociones_creada_por_idx on public.promociones (creada_por);

-- ── quién puede qué ──────────────────────────────────────────────────────────────────────────
alter table public.promociones enable row level security;

create policy "promociones: las administradoras las ven"
  on public.promociones for select to authenticated
  using ((select privado.es_admin()));

create policy "promociones: las administradoras las crean"
  on public.promociones for insert to authenticated
  with check ((select privado.es_admin()));

create policy "promociones: las administradoras las editan"
  on public.promociones for update to authenticated
  using ((select privado.es_admin()))
  with check ((select privado.es_admin()));

-- sin permiso de borrar; id, creada_en y creada_por los pone la base y no se pueden cambiar
revoke all on public.promociones from anon, authenticated;
grant select on public.promociones to authenticated;
grant insert (nombre, mensaje, porcentaje, aplica_a, desde, hasta) on public.promociones to authenticated;
grant update (nombre, mensaje, porcentaje, aplica_a, desde, hasta, apagada) on public.promociones to authenticated;

-- ── la promoción de hoy (para la página pública; solo lo que leen las familias) ──────────────
create or replace function public.promocion_vigente()
returns table (id uuid, nombre text, mensaje text, porcentaje integer, aplica_a text, hasta date)
language sql
stable
security definer
set search_path = ''
as $$
  select p.id, p.nombre, p.mensaje, p.porcentaje, p.aplica_a, p.hasta
  from public.promociones p
  where not p.apagada
    and (now() at time zone 'America/Costa_Rica')::date between p.desde and p.hasta
  limit 1;
$$;
revoke all on function public.promocion_vigente() from public;
grant execute on function public.promocion_vigente() to anon, authenticated;
