-- ============================================================================================
-- Los precios los pone la base, y reintentar un envío no lo duplica
--
--   · Antes la base sumaba los montos que mandaba la página: alguien podía mandar ₡0 y matricular sin
--     pagar. Ahora la matrícula y la mensualidad salen de aquí, según el grupo y cuántos días viene.
--     Si cambian los precios hay que cambiarlos en los DOS lados: aquí y en js/data/grupos.js
--     (y js/config/constants.js, el costo de la matrícula). Si no calzan, la base no acepta (PR004).
--   · Cada envío lleva un número propio (envio). Si se cae el internet después de guardar y la familia
--     vuelve a tocar «Terminar», la base reconoce el envío y contesta que ya está, sin guardarlo otra vez.
--     Si reintenta con datos distintos, avisa que ya había una recibida (PR005).
--   · La página anterior (que no manda envio) sigue funcionando igual.
-- ============================================================================================

-- ── los precios ──────────────────────────────────────────────────────────────────────────────
create table privado.precio_matricula (
  unica boolean primary key default true check (unica),
  monto integer not null check (monto >= 0)
);
insert into privado.precio_matricula (monto) values (12000);

create table privado.precios (
  grupo       text not null check (grupo ~ '^[a-z0-9-]{1,40}$'),
  dias        integer not null check (dias between 1 and 7),
  sede        text not null,
  modalidad   text not null,
  mensualidad integer not null check (mensualidad >= 0),
  primary key (grupo, dias)
);
comment on table privado.precios is 'La mensualidad de cada grupo según cuántos días a la semana viene. Los mismos de js/data/grupos.js.';

insert into privado.precios (sede, modalidad, grupo, dias, mensualidad) values
  ('naranjo', 'recreativa', 'nar-bg-1', 1, 20000), ('naranjo', 'recreativa', 'nar-bg-2', 1, 20000),
  ('naranjo', 'recreativa', 'nar-r1', 1, 16000), ('naranjo', 'recreativa', 'nar-r2', 1, 16000),
  ('naranjo', 'recreativa', 'nar-r3', 1, 16000), ('naranjo', 'recreativa', 'nar-r4', 1, 16000),
  ('naranjo', 'competitiva', 'nar-pn', 1, 20000),
  ('naranjo', 'competitiva', 'nar-n1', 1, 22000), ('naranjo', 'competitiva', 'nar-n1', 2, 28000),
  ('naranjo', 'competitiva', 'nar-n2', 2, 28000), ('naranjo', 'competitiva', 'nar-n3-4', 3, 35000),
  ('naranjo', 'competitiva', 'nar-n5-8', 5, 45000),
  ('san-ramon', 'recreativa', 'sr-bg-1', 1, 18000), ('san-ramon', 'recreativa', 'sr-bg-2', 1, 18000),
  ('san-ramon', 'recreativa', 'sr-r1', 1, 15000), ('san-ramon', 'recreativa', 'sr-r2', 1, 15000),
  ('san-ramon', 'recreativa', 'sr-r3', 1, 15000), ('san-ramon', 'recreativa', 'sr-r4', 1, 15000),
  ('san-ramon', 'competitiva', 'sr-pn', 1, 20000),
  ('san-ramon', 'competitiva', 'sr-n1', 1, 20000), ('san-ramon', 'competitiva', 'sr-n1', 2, 25000),
  ('san-ramon', 'competitiva', 'sr-n2-3', 2, 30000), ('san-ramon', 'competitiva', 'sr-n4', 4, 38000);

alter table privado.precio_matricula enable row level security;
alter table privado.precios enable row level security;
revoke all on privado.precio_matricula, privado.precios from public, anon, authenticated;

/** La matrícula con los montos de la base. Los días se cuentan de los nombres («Miércoles y viernes»), no del número que mande la página. */
create function privado.con_precio(matricula jsonb)
returns jsonb
language plpgsql
stable
set search_path = ''
as $$
declare
  v_datos     jsonb := matricula -> 'datos';
  v_matricula integer;
  v_precio    privado.precios;
  v_dias      integer;
begin
  if jsonb_typeof(v_datos) is distinct from 'object' then
    raise exception 'Faltan los datos de la matrícula' using errcode = '22023';
  end if;
  select count(distinct d.dia[1]) into v_dias
  from regexp_matches(lower(coalesce(v_datos ->> 'Días', '')), '(lunes|martes|miércoles|jueves|viernes|sábado)', 'g') as d(dia);

  select p.monto into strict v_matricula from privado.precio_matricula p;
  select p.* into v_precio from privado.precios p
  where p.grupo = matricula ->> 'grupo' and p.dias = v_dias
    and p.sede = matricula ->> 'sede' and p.modalidad = matricula ->> 'modalidad';
  if not found then
    raise exception 'El grupo o los días no existen' using errcode = 'PR004';
  end if;
  if v_datos -> 'Matrícula' is distinct from to_jsonb(v_matricula)
    or v_datos -> 'Mensualidad' is distinct from to_jsonb(v_precio.mensualidad) then
    raise exception 'Los precios no son los de ahora' using errcode = 'PR004';
  end if;
  return jsonb_set(matricula, '{datos}', v_datos || jsonb_build_object('Cantidad de días', v_dias));
end;
$$;
revoke all on function privado.con_precio(jsonb) from public, anon, authenticated;

-- ── reconocer un envío repetido ──────────────────────────────────────────────────────────────
alter table public.matriculas
  add column envio        uuid,
  add column envio_huella text,
  add constraint matriculas_envio_key unique (envio, hermana_n);
comment on column public.matriculas.envio is 'El número del envío: si la página lo reintenta, no se guarda dos veces.';
comment on column public.matriculas.envio_huella is 'Huella de lo que se mandó (sin el comprobante), para saber si el reintento trae lo mismo.';

/** La que ya se guardó con ese envío (null si es nuevo). Aparta el envío para que dos toques seguidos no entren a la vez. */
create function privado.ya_recibida(p_envio uuid, p_huella text)
returns public.matriculas
language plpgsql
set search_path = ''
as $$
declare
  v_fila public.matriculas;
begin
  if p_envio is null then return null; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_envio::text, 0));
  select m.* into v_fila from public.matriculas m where m.envio = p_envio order by m.hermana_n limit 1;
  if v_fila.id is not null and v_fila.envio_huella is distinct from p_huella then
    raise exception 'Ya habíamos recibido esta matrícula con otros datos' using errcode = 'PR005';
  end if;
  return v_fila;
end;
$$;
revoke all on function privado.ya_recibida(uuid, text) from public, anon, authenticated;

-- ── lo que llama la página (los permisos no cambian: create or replace los conserva) ─────────
/** Una sola atleta. */
create or replace function public.registrar_matricula(matricula jsonb)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_envio  uuid := nullif(matricula ->> 'envio', '')::uuid;
  v_huella text := md5((matricula - 'comprobante')::text);
  v_antes  public.matriculas := privado.ya_recibida(v_envio, v_huella);
  v_id     uuid;
begin
  if v_antes.id is not null then return v_antes.id; end if;
  perform privado.revisar_envio(matricula ->> 'correo', matricula ->> 'comprobante');
  v_id := privado.guardar_matricula(privado.con_precio(matricula), null, 1, 0);
  update public.matriculas m set envio = v_envio, envio_huella = v_huella where m.id = v_id and v_envio is not null;
  return v_id;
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
  v_envio   uuid;
  v_huella  text;
  v_antes   public.matriculas;
begin
  if jsonb_typeof(matriculas) is distinct from 'array' or jsonb_array_length(matriculas) not between 2 and 4 then
    raise exception 'Se matriculan juntas de 2 a 4 atletas' using errcode = '22023';
  end if;
  v_envio := nullif(matriculas -> 0 ->> 'envio', '')::uuid;
  select md5(string_agg((x.m - 'comprobante')::text, '|' order by x.n)) into v_huella
  from jsonb_array_elements(matriculas) with ordinality as x(m, n);
  v_antes := privado.ya_recibida(v_envio, v_huella);
  if v_antes.id is not null then return v_antes.familia; end if;

  -- el correo y el comprobante son los mismos para todas
  v_correo := matriculas -> 0 ->> 'correo';
  v_comprobante := matriculas -> 0 ->> 'comprobante';
  perform privado.revisar_envio(v_correo, v_comprobante);
  select b.* into v_beca from public.beca_hermanas b;

  for i in 1 .. jsonb_array_length(matriculas) loop
    perform privado.guardar_matricula(
      privado.con_precio(matriculas -> (i - 1)) || jsonb_build_object('correo', v_correo, 'comprobante', v_comprobante),
      v_familia, i, case when i >= v_beca.desde_la then v_beca.porcentaje else 0 end);
  end loop;
  update public.matriculas m set envio = v_envio, envio_huella = v_huella where m.familia = v_familia and v_envio is not null;
  -- si a ninguna se le rebajó por la beca, no hay nada que aprobar
  update public.matriculas m set beca_estado = null
  where m.familia = v_familia
    and not exists (select 1 from public.matriculas x where x.familia = v_familia and x.beca > 0);
  return v_familia;
end;
$$;
