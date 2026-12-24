-- ============================================================================================
-- Beca de hermanas: matricular a varias atletas de una vez, con un solo pago
--
--   · Cada atleta queda en su propia fila; las que se matricularon juntas comparten "familia" y el
--     comprobante. La beca se rebaja de la primera mensualidad y queda "por-revisar": la academia
--     confirma en el panel que de verdad son hermanas.
--   · El porcentaje se cambia en el panel (Promociones → Beca de hermanas); queda en beca_hermanas.
--   · La base saca la cuenta por su lado. A una misma mensualidad no se le aplican la promoción y la
--     beca a la vez: gana la que más rebaja.
--   · registrar_matricula() sigue igual para una sola atleta; las filas que ya están no cambian.
-- ============================================================================================

-- ── cuánto es la beca (una sola fila) ────────────────────────────────────────────────────────
create table public.beca_hermanas (
  unica      boolean primary key default true check (unica),
  porcentaje integer not null default 15 check (porcentaje between 0 and 100),
  desde_la   integer not null default 2 check (desde_la in (1, 2))
);
comment on table public.beca_hermanas is 'El descuento al matricular hermanas juntas (0 = sin descuento).';
comment on column public.beca_hermanas.desde_la is '1 = se le aplica a todas; 2 = de la segunda atleta en adelante.';
insert into public.beca_hermanas default values;

alter table public.beca_hermanas enable row level security;
create policy "beca_hermanas: las administradoras la ven"
  on public.beca_hermanas for select to authenticated
  using ((select privado.es_admin()));
create policy "beca_hermanas: las administradoras la cambian"
  on public.beca_hermanas for update to authenticated
  using ((select privado.es_admin()))
  with check ((select privado.es_admin()));
revoke all on public.beca_hermanas from anon, authenticated;
grant select on public.beca_hermanas to authenticated;
grant update (porcentaje, desde_la) on public.beca_hermanas to authenticated;

/** La beca de ahora, para la página pública. */
create or replace function public.beca_vigente()
returns table (porcentaje integer, desde_la integer)
language sql
stable
security definer
set search_path = ''
as $$
  select b.porcentaje, b.desde_la from public.beca_hermanas b;
$$;
revoke all on function public.beca_vigente() from public;
grant execute on function public.beca_vigente() to anon, authenticated;

-- ── lo nuevo en cada matrícula ───────────────────────────────────────────────────────────────
alter table public.matriculas
  add column familia     uuid,
  add column hermana_n   smallint not null default 1 check (hermana_n between 1 and 4),
  add column beca        integer not null default 0 check (beca >= 0),
  add column beca_estado text check (beca_estado in ('por-revisar', 'aprobada', 'rechazada'));
comment on column public.matriculas.familia is 'Las que se matricularon juntas (hermanas) tienen el mismo; null = se matriculó sola.';
comment on column public.matriculas.hermana_n is 'El orden dentro de la familia (1, 2, 3…).';
comment on column public.matriculas.beca is 'Cuánto se le rebajó por la beca de hermanas, en colones (ya está incluido en descuento).';
comment on column public.matriculas.beca_estado is 'Si la academia ya revisó que son hermanas (null = no aplica).';
create index matriculas_familia_idx on public.matriculas (familia) where familia is not null;

-- el comprobante sigue siendo de una sola matrícula, salvo entre las hermanas que se matricularon juntas
alter table public.matriculas drop constraint matriculas_comprobante_key;
alter table public.matriculas add constraint matriculas_comprobante_key unique (comprobante, hermana_n);

grant update (beca_estado) on public.matriculas to authenticated;

-- ── guardar una matrícula (interno: lo usan las dos funciones públicas de abajo) ─────────────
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
  v_en_matri    integer := 0; -- lo que rebaja la promoción en la matrícula
  v_en_mens     integer := 0; -- y en la primera mensualidad
  v_beca        integer := 0;
  v_descuento   integer;
begin
  if jsonb_typeof(matricula -> 'datos') is distinct from 'object' then
    raise exception 'Faltan los datos de la matrícula' using errcode = '22023';
  end if;
  v_datos := (matricula -> 'datos') - 'Promoción' - 'Descuento';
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
  if (v_promo.id is not null or p_beca > 0)
    and (v_matricula is null or v_mensualidad is null or v_matricula < 0 or v_mensualidad < 0) then
    raise exception 'Faltan los montos de la matrícula' using errcode = '22023';
  end if;

  if v_promo.aplica_a in ('matricula', 'ambas') then
    v_en_matri := round(v_matricula * v_promo.porcentaje / 100.0)::integer;
  end if;
  if v_promo.aplica_a in ('mensualidad', 'ambas') then
    v_en_mens := round(v_mensualidad * v_promo.porcentaje / 100.0)::integer;
  end if;
  -- la beca es sobre la mensualidad; si la promoción también lo es, queda la que más rebaja
  v_beca := round(coalesce(v_mensualidad, 0) * p_beca / 100.0)::integer;
  if v_beca > v_en_mens then
    v_en_mens := 0;
    if v_promo.aplica_a = 'ambas' then
      v_promo.aplica_a := 'matricula';
    elsif v_promo.aplica_a = 'mensualidad' then
      v_promo := null;
    end if;
  else
    v_beca := 0;
  end if;
  v_descuento := v_en_matri + v_en_mens + v_beca;

  if v_promo.id is not null then
    v_datos := v_datos || jsonb_build_object('Promoción', v_promo.nombre || ' (' || v_promo.porcentaje || '% en '
      || case v_promo.aplica_a when 'matricula' then 'la matrícula'
           when 'mensualidad' then 'la primera mensualidad'
           else 'la matrícula y la primera mensualidad' end || ')');
  end if;
  if v_promo.id is not null or v_beca > 0 then
    v_datos := v_datos || jsonb_build_object('Descuento', v_descuento);
  end if;

  -- el total tiene que ser matrícula + mensualidad − descuento
  if v_total is distinct from v_matricula + v_mensualidad - v_descuento then
    raise exception 'El total no calza con los montos de ahora' using errcode = 'PR001';
  end if;
  v_datos := v_datos || jsonb_build_object('Total pagado', v_total);

  insert into public.matriculas (codigo_pago, sede, modalidad, grupo, atleta, correo, total, datos, comprobante,
    promocion, descuento, familia, hermana_n, beca, beca_estado)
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
    case when p_familia is not null then 'por-revisar' end
  )
  returning id into v_id;

  return v_id;
end;
$$;
revoke all on function privado.guardar_matricula(jsonb, uuid, integer, integer) from public, anon, authenticated;

/** Lo que se revisa antes de guardar: el comprobante y que no sean envíos repetidos. */
create or replace function privado.revisar_envio(p_correo text, p_comprobante text)
returns void
language plpgsql
set search_path = ''
as $$
begin
  -- el comprobante tiene que estar subido (que no sea de otra matrícula lo revisa la tabla)
  if p_comprobante is null or not exists (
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
revoke all on function privado.revisar_envio(text, text) from public, anon, authenticated;

-- ── lo que llama la página ───────────────────────────────────────────────────────────────────
/** Una sola atleta. */
create or replace function public.registrar_matricula(matricula jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform privado.revisar_envio(matricula ->> 'correo', matricula ->> 'comprobante');
  return privado.guardar_matricula(matricula, null, 1, 0);
end;
$$;

/** De 2 a 4 hermanas con un solo pago: se guardan todas o ninguna. Devuelve la familia. */
create or replace function public.registrar_hermanas(matriculas jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_familia uuid := gen_random_uuid();
  v_beca    public.beca_hermanas;
  v_correo  text;
  v_comprobante text;
begin
  if jsonb_typeof(matriculas) is distinct from 'array' or jsonb_array_length(matriculas) not between 2 and 4 then
    raise exception 'Se matriculan juntas de 2 a 4 atletas' using errcode = '22023';
  end if;
  -- el correo y el comprobante son los mismos para todas
  v_correo := matriculas -> 0 ->> 'correo';
  v_comprobante := matriculas -> 0 ->> 'comprobante';
  perform privado.revisar_envio(v_correo, v_comprobante);
  select b.* into v_beca from public.beca_hermanas b;

  for i in 1 .. jsonb_array_length(matriculas) loop
    perform privado.guardar_matricula(
      (matriculas -> (i - 1)) || jsonb_build_object('correo', v_correo, 'comprobante', v_comprobante),
      v_familia, i, case when i >= v_beca.desde_la then v_beca.porcentaje else 0 end);
  end loop;
  -- si a ninguna se le rebajó por la beca, no hay nada que aprobar
  update public.matriculas m set beca_estado = null
  where m.familia = v_familia
    and not exists (select 1 from public.matriculas x where x.familia = v_familia and x.beca > 0);
  return v_familia;
end;
$$;
revoke all on function public.registrar_hermanas(jsonb) from public;
grant execute on function public.registrar_hermanas(jsonb) to anon, authenticated;
