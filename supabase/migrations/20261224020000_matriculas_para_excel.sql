-- ============================================================================================
-- Las matrículas nuevas, para los Excel de Google de la academia (google/matriculas-a-excel.gs)
--
--   · El programita de Google pregunta cada 5 minutos con su propia clave. Solo puede LEER, y solo lo que
--     va en el Excel (nada de montos, comprobantes ni notas).
--   · Aquí se guarda la huella (SHA-256) de la clave, nunca la clave. Se anota aparte:
--       insert into privado.claves_lectura (nombre, huella) values ('excel-google', '<huella>');
--   · Para cortarle el acceso: delete from privado.claves_lectura where nombre = 'excel-google';
-- ============================================================================================

create table privado.claves_lectura (
  nombre    text primary key,
  huella    text not null unique check (huella ~ '^[0-9a-f]{64}$'),
  creada_en timestamptz not null default now()
);
alter table privado.claves_lectura enable row level security;
revoke all on privado.claves_lectura from public, anon, authenticated;

/** Las matrículas (sin las anuladas) que llegaron desde p_desde, de la más vieja a la más nueva. */
create or replace function public.matriculas_para_excel(p_clave text, p_desde timestamptz)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
begin
  if not exists (
    select 1 from privado.claves_lectura c
    where c.nombre = 'excel-google' and c.huella = encode(sha256(convert_to(coalesce(p_clave, ''), 'UTF8')), 'hex')
  ) then
    raise exception 'La clave no sirve' using errcode = '42501';
  end if;

  return jsonb_build_object('ahora', now(), 'matriculas', coalesce((
    select jsonb_agg(jsonb_build_object(
      'id', m.id, 'creada_en', m.creada_en, 'sede', m.sede, 'modalidad', m.modalidad, 'grupo', m.grupo,
      'atleta', m.atleta, 'correo', m.correo,
      'datos', m.datos - array['Código de pago', 'Matrícula', 'Mensualidad', 'Promoción', 'Código', 'Descuento', 'Total pagado']
    ) order by m.creada_en, m.hermana_n)
    from public.matriculas m
    where m.creada_en >= p_desde and m.estado <> 'anulada'
  ), '[]'::jsonb));
end;
$$;
revoke all on function public.matriculas_para_excel(text, timestamptz) from public, authenticated;
grant execute on function public.matriculas_para_excel(text, timestamptz) to anon;
