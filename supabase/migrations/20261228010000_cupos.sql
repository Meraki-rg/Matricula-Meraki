-- ============================================================================================
-- El máximo de atletas por grupo
--
--   · Las administradoras lo cambian en el panel (Meraki-Admin → Cupos); la página lo lee con ocupacion().
--   · La base no deja entrar una matrícula nueva si el grupo ya llegó al máximo (PR003).
--   · Bajar el máximo no saca a nadie. Un grupo que no está en la tabla no tiene máximo.
-- ============================================================================================
create table public.cupos (
  grupo  text primary key check (grupo ~ '^[a-z0-9-]{1,40}$'),
  maximo integer not null check (maximo between 0 and 200)
);
comment on table public.cupos is 'Cuántas atletas caben en cada grupo (0 = cerrado). El grupo es el id de js/data/grupos.js.';

alter table public.cupos enable row level security;
revoke all on public.cupos from anon, authenticated;
grant select on public.cupos to authenticated;
grant insert (grupo, maximo), update (grupo, maximo) on public.cupos to authenticated;

create policy "cupos: las administradoras los ven"
  on public.cupos for select to authenticated using ((select privado.es_admin()));
create policy "cupos: las administradoras los agregan"
  on public.cupos for insert to authenticated with check ((select privado.es_admin()));
create policy "cupos: las administradoras los cambian"
  on public.cupos for update to authenticated
  using ((select privado.es_admin())) with check ((select privado.es_admin()));

insert into public.cupos (grupo, maximo) values
  ('nar-bg-1', 15), ('nar-bg-2', 15), ('nar-r1', 15), ('nar-r2', 15), ('nar-r3', 15), ('nar-r4', 15),
  ('nar-pn', 15), ('nar-n1', 15), ('nar-n2', 15), ('nar-n3-4', 15), ('nar-n5-8', 15),
  ('sr-bg-1', 8), ('sr-bg-2', 8), ('sr-r1', 12), ('sr-r2', 15), ('sr-r3', 12), ('sr-r4', 15),
  ('sr-pn', 10), ('sr-n1', 15), ('sr-n2-3', 15), ('sr-n4', 15);

-- lo que lee la página: además de las ocupadas, el máximo (null = grupo sin máximo anotado)
drop function public.ocupacion();
create function public.ocupacion()
returns table (grupo text, ocupados integer, maximo integer)
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(c.grupo, m.grupo), coalesce(m.n, 0), c.maximo
  from public.cupos c
  full join (
    select x.grupo, count(*)::integer as n
    from public.matriculas x
    where x.estado <> 'anulada'
    group by x.grupo
  ) m on m.grupo = c.grupo;
$$;
revoke all on function public.ocupacion() from public;
grant execute on function public.ocupacion() to anon, authenticated;

/** Una matrícula nueva solo entra si queda campo. Se aparta la fila del grupo para que dos familias no tomen el mismo último campo. */
create function privado.revisar_cupo()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  v_maximo integer;
begin
  select c.maximo into v_maximo from public.cupos c where c.grupo = new.grupo for update;
  if found and (
    select count(*) from public.matriculas m where m.grupo = new.grupo and m.estado <> 'anulada'
  ) >= v_maximo then
    raise exception 'El grupo ya está lleno' using errcode = 'PR003';
  end if;
  return new;
end;
$$;
revoke all on function privado.revisar_cupo() from public, anon, authenticated;

create trigger matriculas_revisar_cupo
  before insert on public.matriculas
  for each row execute function privado.revisar_cupo();
