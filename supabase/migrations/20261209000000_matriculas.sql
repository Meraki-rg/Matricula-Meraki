-- ============================================================================================
-- Matrículas de Meraki
--
--   · El público (la página de matrícula) NO puede leer ni cambiar nada: solo sube el comprobante
--     a un almacenamiento privado y llama a registrar_matricula(), que revisa los datos y guarda.
--   · Las administradoras (tabla administradoras) entran con su correo y contraseña y pueden ver,
--     confirmar, anular y descargar las matrículas.
--   · ocupacion() le dice a la página cuántos cupos van ocupados por grupo (sin datos personales).
-- ============================================================================================

-- ── quiénes administran ──────────────────────────────────────────────────────────────────────
create table public.administradoras (
  user_id   uuid primary key references auth.users (id) on delete cascade,
  nombre    text not null,
  creada_en timestamptz not null default now()
);
comment on table public.administradoras is 'Personas de la academia que pueden ver y manejar las matrículas.';

alter table public.administradoras enable row level security;

/** ¿La persona que hace la consulta es administradora? */
create or replace function public.es_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.administradoras a where a.user_id = (select auth.uid()));
$$;
revoke all on function public.es_admin() from public, anon;
grant execute on function public.es_admin() to authenticated;

create policy "administradoras: se ven entre ellas"
  on public.administradoras for select to authenticated
  using ((select public.es_admin()));

-- ── las matrículas ───────────────────────────────────────────────────────────────────────────
create type public.estado_matricula as enum ('pendiente', 'confirmada', 'anulada');

create table public.matriculas (
  id             uuid primary key default gen_random_uuid(),
  creada_en      timestamptz not null default now(),
  actualizada_en timestamptz not null default now(),
  estado         public.estado_matricula not null default 'pendiente',
  codigo_pago    text not null check (char_length(codigo_pago) between 3 and 80),
  sede           text not null check (sede ~ '^[a-z0-9-]{1,40}$'),
  modalidad      text not null check (modalidad ~ '^[a-z0-9-]{1,40}$'),
  grupo          text not null check (grupo ~ '^[a-z0-9-]{1,40}$'),
  atleta         text not null check (char_length(atleta) between 2 and 120),
  correo         text not null check (correo ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(correo) <= 160),
  total          integer check (total >= 0),
  datos          jsonb not null check (jsonb_typeof(datos) = 'object' and pg_column_size(datos) < 32768),
  comprobante    text unique,
  nota           text check (char_length(nota) <= 2000),
  revisada_por   uuid references auth.users (id) on delete set null,
  revisada_en    timestamptz
);
comment on table public.matriculas is 'Una fila por matrícula. datos guarda todas las respuestas del formulario, en el orden de las columnas del Excel.';
comment on column public.matriculas.comprobante is 'Nombre del archivo en el almacenamiento privado "comprobantes".';

create index matriculas_sede_fecha_idx on public.matriculas (sede, creada_en desc);
create index matriculas_grupo_idx on public.matriculas (grupo) where estado <> 'anulada';
create index matriculas_estado_idx on public.matriculas (estado);
create index matriculas_correo_fecha_idx on public.matriculas (correo, creada_en desc);
create index matriculas_revisada_por_idx on public.matriculas (revisada_por);

alter table public.matriculas enable row level security;

create policy "matriculas: las administradoras las ven"
  on public.matriculas for select to authenticated
  using ((select public.es_admin()));

create policy "matriculas: las administradoras las actualizan"
  on public.matriculas for update to authenticated
  using ((select public.es_admin()))
  with check ((select public.es_admin()));

-- las administradoras solo cambian el estado y la nota; lo que llenó la familia no se toca
revoke all on public.matriculas from anon, authenticated;
grant select on public.matriculas to authenticated;
grant update (estado, nota) on public.matriculas to authenticated;
revoke all on public.administradoras from anon, authenticated;
grant select on public.administradoras to authenticated;

/** Al cambiar el estado o la nota: anota cuándo y quién. */
create or replace function public.matriculas_al_actualizar()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.actualizada_en := now();
  if new.estado is distinct from old.estado then
    new.revisada_por := (select auth.uid());
    new.revisada_en := now();
  end if;
  return new;
end;
$$;

create trigger matriculas_al_actualizar
  before update on public.matriculas
  for each row execute function public.matriculas_al_actualizar();

-- ── el almacenamiento privado de los comprobantes ───────────────────────────────────────────
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('comprobantes', 'comprobantes', false, 5242880,
        array['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif', 'application/pdf']);

-- el público solo puede SUBIR (no ver, no cambiar, no borrar), con nombre <uuid>.<extensión>
create policy "comprobantes: el público sube"
  on storage.objects for insert to anon, authenticated
  with check (
    bucket_id = 'comprobantes'
    and name ~ '^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|jpeg|png|webp|heic|heif|pdf)$'
  );

create policy "comprobantes: las administradoras los ven"
  on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes' and (select public.es_admin()));

-- ── registrar una matrícula (lo único que el público puede hacer con la tabla) ───────────────
create or replace function public.registrar_matricula(matricula jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id          uuid;
  v_correo      text := lower(trim(matricula ->> 'correo'));
  v_comprobante text := matricula ->> 'comprobante';
begin
  if jsonb_typeof(matricula -> 'datos') is distinct from 'object' then
    raise exception 'Faltan los datos de la matrícula' using errcode = '22023';
  end if;

  -- el comprobante tiene que estar subido y no ser de otra matrícula
  if v_comprobante is null or not exists (
    select 1 from storage.objects o where o.bucket_id = 'comprobantes' and o.name = v_comprobante
  ) then
    raise exception 'No encontramos el comprobante' using errcode = '22023';
  end if;

  -- freno contra envíos repetidos o automáticos: máximo 6 por correo en una hora
  if (select count(*) from public.matriculas m
      where m.correo = v_correo and m.creada_en > now() - interval '1 hour') >= 6 then
    raise exception 'Demasiadas matrículas seguidas con este correo. Intente más tarde.' using errcode = '54000';
  end if;

  insert into public.matriculas (codigo_pago, sede, modalidad, grupo, atleta, correo, total, datos, comprobante)
  values (
    trim(matricula ->> 'codigo_pago'),
    matricula ->> 'sede',
    matricula ->> 'modalidad',
    matricula ->> 'grupo',
    trim(matricula ->> 'atleta'),
    v_correo,
    nullif(matricula ->> 'total', '')::integer,
    matricula -> 'datos',
    v_comprobante
  )
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function public.registrar_matricula(jsonb) from public;
grant execute on function public.registrar_matricula(jsonb) to anon, authenticated;

-- ── cupos ocupados por grupo (para la página pública; sin datos personales) ─────────────────
create or replace function public.ocupacion()
returns table (grupo text, ocupados integer)
language sql
stable
security definer
set search_path = ''
as $$
  select m.grupo, count(*)::integer
  from public.matriculas m
  where m.estado <> 'anulada'
  group by m.grupo;
$$;
revoke all on function public.ocupacion() from public;
grant execute on function public.ocupacion() to anon, authenticated;
