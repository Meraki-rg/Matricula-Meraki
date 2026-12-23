-- ============================================================================================
-- El descuento de las promociones en la matrícula
--
--   · matriculas guarda cuál promoción se usó y cuánto se rebajó (las que ya están quedan sin
--     promoción y con descuento 0; sus datos no cambian).
--   · registrar_matricula() calcula el descuento por su cuenta: la página solo dice cuál promoción
--     vio la familia. Si no existe, está apagada o el total no calza, no la registra.
--   · Sin promoción sigue igual que antes; solo se revisa que el total sea matrícula + mensualidad.
-- ============================================================================================

alter table public.matriculas
  add column promocion uuid references public.promociones (id),
  add column descuento integer not null default 0 check (descuento >= 0);
comment on column public.matriculas.promocion is 'La promoción que se le aplicó (null = ninguna).';
comment on column public.matriculas.descuento is 'Cuánto se le rebajó en total, en colones.';

create index matriculas_promocion_idx on public.matriculas (promocion) where promocion is not null;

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
  -- lo de la promoción lo escribe la base, no lo que mande la página
  v_datos       jsonb;
  v_total       integer := nullif(matricula ->> 'total', '')::integer;
  v_matricula   integer;
  v_mensualidad integer;
  v_promo       public.promociones;
  v_descuento   integer := 0;
begin
  if jsonb_typeof(matricula -> 'datos') is distinct from 'object' then
    raise exception 'Faltan los datos de la matrícula' using errcode = '22023';
  end if;
  v_datos := (matricula -> 'datos') - 'Promoción' - 'Descuento';
  v_matricula := nullif(v_datos ->> 'Matrícula', '')::integer;
  v_mensualidad := nullif(v_datos ->> 'Mensualidad', '')::integer;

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
    if v_matricula is null or v_mensualidad is null or v_matricula < 0 or v_mensualidad < 0 then
      raise exception 'Faltan los montos de la matrícula' using errcode = '22023';
    end if;
    if v_promo.aplica_a in ('matricula', 'ambas') then
      v_descuento := v_descuento + round(v_matricula * v_promo.porcentaje / 100.0)::integer;
    end if;
    if v_promo.aplica_a in ('mensualidad', 'ambas') then
      v_descuento := v_descuento + round(v_mensualidad * v_promo.porcentaje / 100.0)::integer;
    end if;
    v_datos := v_datos || jsonb_build_object(
      'Promoción', v_promo.nombre || ' (' || v_promo.porcentaje || '% en '
        || case v_promo.aplica_a when 'matricula' then 'la matrícula'
             when 'mensualidad' then 'la primera mensualidad'
             else 'la matrícula y la primera mensualidad' end || ')',
      'Descuento', v_descuento);
  end if;

  -- el total tiene que ser matrícula + mensualidad − descuento
  if v_total is distinct from v_matricula + v_mensualidad - v_descuento then
    raise exception 'El total no calza con los montos de ahora' using errcode = 'PR001';
  end if;
  v_datos := v_datos || jsonb_build_object('Total pagado', v_total);

  insert into public.matriculas (codigo_pago, sede, modalidad, grupo, atleta, correo, total, datos, comprobante, promocion, descuento)
  values (
    trim(matricula ->> 'codigo_pago'),
    matricula ->> 'sede',
    matricula ->> 'modalidad',
    matricula ->> 'grupo',
    trim(matricula ->> 'atleta'),
    v_correo,
    v_total,
    v_datos,
    v_comprobante,
    v_promo.id,
    v_descuento
  )
  returning id into v_id;

  return v_id;
end;
$$;
-- los permisos no cambian: create or replace conserva los que ya tenía (el público la puede llamar)
