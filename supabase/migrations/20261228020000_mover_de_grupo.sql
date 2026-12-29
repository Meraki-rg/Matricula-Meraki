-- ============================================================================================
-- Cambiar a una atleta de grupo desde el panel («Mover a este grupo»)
--
--   · Solo una administradora, y solo cambia lo que depende del grupo: el resto de lo que llenó la
--     familia sigue sin poderse tocar.
--   · Aquí no se revisa el máximo: la academia puede acomodar a alguien en un grupo lleno.
-- ============================================================================================
create function public.mover_de_grupo(p_id uuid, p_grupo text, p_modalidad text, p_datos jsonb)
returns setof public.matriculas
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not privado.es_admin() then
    raise exception 'Solo una administradora puede cambiar de grupo' using errcode = '42501';
  end if;
  return query
  update public.matriculas m
  set grupo = p_grupo,
      modalidad = p_modalidad,
      -- de los datos, solo lo que depende del grupo
      datos = m.datos || coalesce((
        select jsonb_object_agg(d.key, d.value) from jsonb_each(p_datos) d
        where d.key in ('Grupo', 'Modalidad', 'Días', 'Cantidad de días', 'Horario', 'Modalidad grupal', 'Nueva o ya entrena')
      ), '{}'::jsonb)
  where m.id = p_id
  returning m.*;
end;
$$;
revoke all on function public.mover_de_grupo(uuid, text, text, jsonb) from public, anon;
grant execute on function public.mover_de_grupo(uuid, text, text, jsonb) to authenticated;
