-- ============================================================================================
-- Borrar matrículas desde el panel (Meraki-Admin → Reiniciar)
--
--   · Solo una administradora, y solo con borrar_matriculas(): la tabla sigue sin permiso de borrar.
--   · Se borran exactamente las que se le mandan (las que ella tenía en pantalla). Una que entre
--     mientras tanto no se toca.
--   · El comprobante se borra aparte (API de almacenamiento), y solo si ya no es de ninguna
--     matrícula: las hermanas comparten uno, y puede que una esté en otro grupo.
-- ============================================================================================

/**
 * Borra las matrículas p_ids; con p_grupo, solo las que sigan en ese grupo.
 * Devuelve cuántas borró y los comprobantes que quedaron sin matrícula.
 */
create or replace function public.borrar_matriculas(p_ids uuid[], p_grupo text default null)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_borradas     integer;
  v_comprobantes jsonb;
begin
  if not privado.es_admin() then
    raise exception 'Solo una administradora puede borrar matrículas' using errcode = '42501';
  end if;

  with borradas as (
    delete from public.matriculas m
    where m.id = any (p_ids) and (p_grupo is null or m.grupo = p_grupo)
    returning m.id, m.comprobante
  )
  select count(*),
         coalesce(jsonb_agg(distinct b.comprobante) filter (
           where b.comprobante is not null
             -- aquí todavía se ven todas las filas: quedan las que no se están borrando
             and not exists (
               select 1 from public.matriculas o
               where o.comprobante = b.comprobante and o.id not in (select x.id from borradas x)
             )), '[]'::jsonb)
  into v_borradas, v_comprobantes
  from borradas b;

  return jsonb_build_object('borradas', v_borradas, 'comprobantes', v_comprobantes);
end;
$$;
revoke all on function public.borrar_matriculas(uuid[], text) from public, anon;
grant execute on function public.borrar_matriculas(uuid[], text) to authenticated;

-- un comprobante solo se puede borrar cuando ya no es de ninguna matrícula
create policy "comprobantes: las administradoras borran los sueltos"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'comprobantes'
    and (select privado.es_admin())
    and not exists (select 1 from public.matriculas m where m.comprobante = storage.objects.name)
  );
