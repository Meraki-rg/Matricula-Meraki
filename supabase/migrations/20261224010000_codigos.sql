-- ============================================================================================
-- Becas y ofertas con código (por ejemplo, la beca de limpieza)
--
--   · Las administradoras crean el código en el panel (Promociones y becas → Con código) y se lo dan a
--     la familia. En la matrícula se escribe en su propia pantalla y se le aplica a UNA atleta.
--   · El público NO puede leer la tabla: solo pregunta por un código que ya se sabe (validar_codigo).
--   · Los descuentos no se suman: en la matrícula, y aparte en la primera mensualidad, queda el que más
--     rebaja (promoción, beca de hermanas o código).
--   · Un código que cubre todo deja el total en ₡0: solo en ese caso no se pide comprobante.
--   · Lo que ya está guardado no cambia, y la página anterior (sin códigos) sigue funcionando igual.
-- ============================================================================================

create table public.codigos (
  id         uuid primary key default gen_random_uuid(),
  codigo     text not null unique check (codigo ~ '^[A-Z0-9][A-Z0-9-]{2,18}[A-Z0-9]$'),
  nombre     text not null check (char_length(trim(nombre)) between 2 and 80),
  nota       text check (char_length(nota) <= 300),
  porcentaje integer not null check (porcentaje between 1 and 100),
  aplica_a   text not null check (aplica_a in ('matricula', 'mensualidad', 'ambas')),
  usos_max   integer default 1 check (usos_max between 1 and 500),
  hasta      date,
  apagada    boolean not null default false,
  creada_en  timestamptz not null default now(),
  creada_por uuid default auth.uid() references auth.users (id) on delete set null
);
comment on table public.codigos is 'Becas y ofertas que se canjean con un código en la matrícula.';
comment on column public.codigos.codigo is 'En mayúsculas, sin tildes ni espacios (de 4 a 20 letras, números o guiones).';
comment on column public.codigos.nombre is 'Lo que lee la familia al canjearlo.';
comment on column public.codigos.nota is 'Para quién es; solo lo ve la academia.';
comment on column public.codigos.usos_max is 'En cuántas matrículas se puede usar (null = sin límite). Las anuladas no cuentan.';
comment on column public.codigos.hasta is 'Último día para usarlo, incluido (null = no vence).';
create index codigos_creada_por_idx on public.codigos (creada_por);

alter table public.codigos enable row level security;
create policy "codigos: las administradoras los ven"
  on public.codigos for select to authenticated
  using ((select privado.es_admin()));
create policy "codigos: las administradoras los crean"
  on public.codigos for insert to authenticated
  with check ((select privado.es_admin()));
create policy "codigos: las administradoras los editan"
  on public.codigos for update to authenticated
  using ((select privado.es_admin()))
  with check ((select privado.es_admin()));
-- sin permiso de borrar: así queda el historial
revoke all on public.codigos from anon, authenticated;
grant select on public.codigos to authenticated;
grant insert (codigo, nombre, nota, porcentaje, aplica_a, usos_max, hasta) on public.codigos to authenticated;
grant update (codigo, nombre, nota, porcentaje, aplica_a, usos_max, hasta, apagada) on public.codigos to authenticated;

-- ── lo nuevo en cada matrícula ───────────────────────────────────────────────────────────────
alter table public.matriculas
  add column codigo       uuid references public.codigos (id),
  add column codigo_monto integer not null default 0 check (codigo_monto >= 0);
comment on column public.matriculas.codigo is 'El código que canjeó (null = ninguno).';
comment on column public.matriculas.codigo_monto is 'Cuánto se le rebajó por el código, en colones (ya está incluido en descuento).';
create index matriculas_codigo_idx on public.matriculas (codigo) where codigo is not null;

-- ── ¿sirve este código? ──────────────────────────────────────────────────────────────────────
/** El código, si todavía se puede usar. Con las mismas 3 horas de gracia de las promociones. */
create or replace function privado.codigo_vigente(p_codigo text)
returns setof public.codigos
language sql
stable
set search_path = ''
as $$
  select c.* from public.codigos c
  where c.codigo = upper(trim(p_codigo))
    and not c.apagada
    and (c.hasta is null or (now() at time zone 'America/Costa_Rica') < c.hasta + 1 + interval '3 hours')
    and (c.usos_max is null
      or (select count(*) from public.matriculas m where m.codigo = c.id and m.estado <> 'anulada') < c.usos_max);
$$;
revoke all on function privado.codigo_vigente(text) from public, anon, authenticated;

/** Para la página pública: lo que da un código que la familia ya tiene (nada si no sirve). */
create or replace function public.validar_codigo(p_codigo text)
returns table (codigo text, nombre text, porcentaje integer, aplica_a text, quedan integer)
language sql
stable
security definer
set search_path = ''
as $$
  select c.codigo, c.nombre, c.porcentaje, c.aplica_a,
    c.usos_max - (select count(*)::integer from public.matriculas m where m.codigo = c.id and m.estado <> 'anulada')
  from privado.codigo_vigente(p_codigo) c;
$$;
revoke all on function public.validar_codigo(text) from public;
grant execute on function public.validar_codigo(text) to anon, authenticated;

-- ── guardar una matrícula, ahora también con código ──────────────────────────────────────────
create or replace function privado.guardar_matricula(matricula jsonb, p_familia uuid, p_n integer, p_beca integer)
returns uuid
language plpgsql
set search_path = ''
as $$
declare
  v_id          uuid;
  -- lo de los descuentos lo escribe la base, no lo que mande la página
  v_datos       jsonb;
  v_total       integer := nullif(matricula ->> 'total', '')::integer;
  v_matricula   integer;
  v_mensualidad integer;
  v_promo       public.promociones;
  v_codigo      public.codigos;
  v_en_matri    integer := 0; -- lo que rebaja la promoción en la matrícula
  v_en_mens     integer := 0; -- y en la primera mensualidad
  v_beca        integer := 0;
  v_cod_matri   integer := 0; -- lo que rebaja el código en la matrícula
  v_cod_mens    integer := 0; -- y en la primera mensualidad
  v_descuento   integer;
begin
  if jsonb_typeof(matricula -> 'datos') is distinct from 'object' then
    raise exception 'Faltan los datos de la matrícula' using errcode = '22023';
  end if;
  v_datos := (matricula -> 'datos') - 'Promoción' - 'Código' - 'Descuento';
  v_matricula := nullif(v_datos ->> 'Matrícula', '')::integer;
  v_mensualidad := nullif(v_datos ->> 'Mensualidad', '')::integer;

  -- la promoción: encendida y en sus fechas (hora de Costa Rica). Se dan 3 horas después del último
  -- día, para quien pagó antes de medianoche y envió la matrícula un ratito después
  if nullif(matricula ->> 'promocion', '') is not null then
    select p.* into v_promo
    from public.promociones p
    where p.id = (matricula ->> 'promocion')::uuid
      and not p.apagada
      and (now() at time zone 'America/Costa_Rica') >= p.desde
      and (now() at time zone 'America/Costa_Rica') < p.hasta + 1 + interval '3 hours';
    if not found then
      raise exception 'La promoción ya no está activa' using errcode = 'PR001';
    end if;
  end if;

  -- el código: se aparta la fila para que dos familias no gasten el mismo último uso a la vez
  if nullif(trim(matricula ->> 'codigo'), '') is not null then
    perform 1 from public.codigos c where c.codigo = upper(trim(matricula ->> 'codigo')) for update;
    select c.* into v_codigo from privado.codigo_vigente(matricula ->> 'codigo') c;
    if not found then
      raise exception 'El código ya no se puede usar' using errcode = 'PR002';
    end if;
  end if;

  if (v_promo.id is not null or v_codigo.id is not null or p_beca > 0)
    and (v_matricula is null or v_mensualidad is null or v_matricula < 0 or v_mensualidad < 0) then
    raise exception 'Faltan los montos de la matrícula' using errcode = '22023';
  end if;

  if v_promo.aplica_a in ('matricula', 'ambas') then
    v_en_matri := round(v_matricula * v_promo.porcentaje / 100.0)::integer;
  end if;
  if v_promo.aplica_a in ('mensualidad', 'ambas') then
    v_en_mens := round(v_mensualidad * v_promo.porcentaje / 100.0)::integer;
  end if;
  v_beca := round(coalesce(v_mensualidad, 0) * p_beca / 100.0)::integer;
  if v_codigo.aplica_a in ('matricula', 'ambas') then
    v_cod_matri := round(v_matricula * v_codigo.porcentaje / 100.0)::integer;
  end if;
  if v_codigo.aplica_a in ('mensualidad', 'ambas') then
    v_cod_mens := round(v_mensualidad * v_codigo.porcentaje / 100.0)::integer;
  end if;

  -- no se suman: en cada parte queda el que más rebaja (en un empate: promoción, beca, código)
  if v_cod_matri > v_en_matri then v_en_matri := 0; else v_cod_matri := 0; end if;
  if v_beca > v_en_mens then v_en_mens := 0; else v_beca := 0; end if;
  if v_cod_mens > greatest(v_en_mens, v_beca) then v_en_mens := 0; v_beca := 0; else v_cod_mens := 0; end if;
  -- lo que no rebajó nada no queda anotado (y el código no se gasta)
  if v_en_matri + v_en_mens = 0 then v_promo := null; end if;
  if v_cod_matri + v_cod_mens = 0 then v_codigo := null; end if;
  v_descuento := v_en_matri + v_en_mens + v_beca + v_cod_matri + v_cod_mens;

  if v_promo.id is not null then
    v_datos := v_datos || jsonb_build_object('Promoción', v_promo.nombre || ' (' || v_promo.porcentaje || '% en '
      || case when v_en_mens = 0 then 'la matrícula' when v_en_matri = 0 then 'la primera mensualidad'
           else 'la matrícula y la primera mensualidad' end || ')');
  end if;
  if v_codigo.id is not null then
    v_datos := v_datos || jsonb_build_object('Código', v_codigo.codigo || ': ' || v_codigo.nombre || ' (' || v_codigo.porcentaje || '% en '
      || case when v_cod_mens = 0 then 'la matrícula' when v_cod_matri = 0 then 'la primera mensualidad'
           else 'la matrícula y la primera mensualidad' end || ')');
  end if;
  if v_descuento > 0 then
    v_datos := v_datos || jsonb_build_object('Descuento', v_descuento);
  end if;

  -- el total tiene que ser matrícula + mensualidad − descuento
  if v_total is distinct from v_matricula + v_mensualidad - v_descuento then
    raise exception 'El total no calza con los montos de ahora' using errcode = 'PR001';
  end if;
  -- sin comprobante, solo si no hay nada que pagar
  if matricula ->> 'comprobante' is null and v_total is distinct from 0 then
    raise exception 'No encontramos el comprobante' using errcode = '22023';
  end if;
  v_datos := v_datos || jsonb_build_object('Total pagado', v_total);

  insert into public.matriculas (codigo_pago, sede, modalidad, grupo, atleta, correo, total, datos, comprobante,
    promocion, descuento, familia, hermana_n, beca, beca_estado, codigo, codigo_monto)
  values (
    trim(matricula ->> 'codigo_pago'),
    matricula ->> 'sede',
    matricula ->> 'modalidad',
    matricula ->> 'grupo',
    trim(matricula ->> 'atleta'),
    lower(trim(matricula ->> 'correo')),
    v_total,
    v_datos,
    matricula ->> 'comprobante',
    v_promo.id,
    v_descuento,
    p_familia,
    p_n,
    v_beca,
    case when p_familia is not null then 'por-revisar' end,
    v_codigo.id,
    v_cod_matri + v_cod_mens
  )
  returning id into v_id;

  return v_id;
end;
$$;

/** Lo que se revisa antes de guardar. Sin comprobante pasa: guardar_matricula() solo lo deja si el total es ₡0. */
create or replace function privado.revisar_envio(p_correo text, p_comprobante text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- el comprobante tiene que estar subido (que no sea de otra matrícula lo revisa la tabla)
  if p_comprobante is not null and not exists (
    select 1 from storage.objects o where o.bucket_id = 'comprobantes' and o.name = p_comprobante
  ) then
    raise exception 'No encontramos el comprobante' using errcode = '22023';
  end if;
  -- freno contra envíos repetidos o automáticos: máximo 6 por correo en una hora
  if (select count(*) from public.matriculas m
      where m.correo = lower(trim(p_correo)) and m.creada_en > now() - interval '1 hour') >= 6 then
    raise exception 'Demasiadas matrículas seguidas con este correo. Intente más tarde.' using errcode = '54000';
  end if;
end;
$$;
-- los permisos de estas dos no cambian: create or replace conserva los que ya tenían
