-- es_admin() se usa solo dentro de las reglas de acceso (RLS): la movemos a un esquema que la API
-- no expone, para que nadie la pueda llamar desde afuera.
create schema if not exists privado;
revoke all on schema privado from public, anon;
grant usage on schema privado to authenticated;

alter function public.es_admin() set schema privado;

drop policy "administradoras: se ven entre ellas" on public.administradoras;
create policy "administradoras: se ven entre ellas"
  on public.administradoras for select to authenticated
  using ((select privado.es_admin()));

drop policy "matriculas: las administradoras las ven" on public.matriculas;
create policy "matriculas: las administradoras las ven"
  on public.matriculas for select to authenticated
  using ((select privado.es_admin()));

drop policy "matriculas: las administradoras las actualizan" on public.matriculas;
create policy "matriculas: las administradoras las actualizan"
  on public.matriculas for update to authenticated
  using ((select privado.es_admin()))
  with check ((select privado.es_admin()));

drop policy "comprobantes: las administradoras los ven" on storage.objects;
create policy "comprobantes: las administradoras los ven"
  on storage.objects for select to authenticated
  using (bucket_id = 'comprobantes' and (select privado.es_admin()));

-- registrar_matricula() y ocupacion() sí son públicas a propósito: son la única puerta del público
-- (revisan los datos adentro y ocupacion() no devuelve datos personales).
