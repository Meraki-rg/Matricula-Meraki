import { CONTENIDO } from '../data/contenido.js';
import { DIAS } from '../data/grupos.js';
import { MODALIDADES } from '../data/modalidades.js';
import { MATRICULA } from '../config/constants.js';
import { abierto, edadTexto, filtrarGrupos, getModalidad, getSede, horaTexto, libres, ocupados, rangoTexto } from '../services/grupos.js';
import { crc, esc, whatsapp } from '../utils/format.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { guardarModalidad, modalidadElegida } from '../services/eleccion.js';
import { encabezado, guia, img } from './components.js';
import { icono } from './icons.js';

const H = CONTENIDO.horarios;

/** Filtros de la pantalla (se conservan mientras no se recargue la página). */
const filtro = { modalidad: 'recreativa', edad: null, dia: null, solo: false };

const rangos = (grupos) =>
  [...new Map(grupos.filter((g) => g.min != null).map((g) => [`${g.min}-${g.max}`, [g.min, g.max]])).values()]
    .sort((a, b) => a[0] - b[0] || a[1] - b[1]);

/** Día de hoy en el formato de DIAS ('lun'…'sab'); null el domingo. */
const HOY = [null, 'lun', 'mar', 'mie', 'jue', 'vie', 'sab'][new Date().getDay()];

/** Precio: fijo, o selector "1 día / 2 días" que cambia el monto con animación. */
function precio(g) {
  if (!g.precios) return `<p class="grupo-precio"><b>${crc(g.precio)}</b> <small>al mes</small></p>`;
  return `
    <div class="grupo-precio">
      <b data-monto>${crc(g.precios[0][1])}</b> <small>al mes</small>
      <span class="seg seg-mini" role="group" aria-label="Días por semana" data-pos="0">
        ${g.precios.map(([etq, monto], k) =>
          `<button type="button" data-precio="${monto}" data-k="${k}" aria-pressed="${k === 0}">${esc(etq)}</button>`).join('')}
        <i class="seg-pastilla" aria-hidden="true"></i>
      </span>
    </div>`;
}

function tarjeta(g, s, n) {
  if (!abierto(g)) return tarjetaNivel(g, s, n);
  const quedan = libres(g);
  const pct = Math.min(100, Math.round((ocupados(g) / g.cupo) * 100));
  return `
    <article class="grupo-card ${quedan ? '' : 'lleno'}" style="--i:${n}">
      <header>
        <h3>${esc(g.nombre)}</h3>
        <span class="tag tag-suave">${edadTexto(g)}</span>
      </header>
      ${diasLista(g)}
      ${g.dias.includes(HOY) ? '<span class="hoy">Hoy hay clase</span>' : ''}
      <p class="grupo-hora">${icono('reloj')} <span>${esc(horaTexto(g))}${g.o && !g.tramos ? ' <small>(uno o ambos días)</small>' : ''}</span></p>
      ${precio(g)}
      <span class="meter"><i class="${quedan ? '' : 'full'}" style="--w:${pct}%"></i></span>
      <p class="grupo-cupos">${quedan ? `Quedan <b>${quedan}</b> de ${g.cupo} cupos` : '<b>Grupo lleno</b>'}</p>
      ${quedan
        ? `<a class="btn btn-chico" href="#sede/${s.id}/matricula?modalidad=${g.modalidad}">Matricular ${icono('derecha')}</a>`
        : `<a class="btn btn-chico ghost" href="${whatsapp(CONTENIDO.contacto.whatsapp, `Hola, quisiera estar en lista de espera para ${g.nombre} (${s.nombre}).`)}" target="_blank" rel="noopener">${icono('whatsapp')} Lista de espera</a>`}
    </article>`;
}

/** Niveles avanzados: informativos, el nivel lo asigna la entrenadora. */
function tarjetaNivel(g, s, n) {
  return `
    <article class="grupo-card grupo-nivel" style="--i:${n}">
      <header>
        <h3>${esc(g.nombre)}</h3>
        <span class="tag tag-suave">${edadTexto(g)}</span>
      </header>
      ${diasLista(g)}
      ${g.dias.includes(HOY) ? '<span class="hoy">Hoy hay clase</span>' : ''}
      <p class="grupo-hora">${icono('reloj')} <span>${esc(horaTexto(g))}</span></p>
      ${precio(g)}
      <p class="grupo-cupos">${icono('trofeo')} ${esc(H.nivel)}</p>
      <a class="btn btn-chico ghost" href="${whatsapp(CONTENIDO.contacto.whatsapp, `Hola, quisiera información del ${g.nombre} competitivo en la sede de ${s.nombre}.`)}" target="_blank" rel="noopener">${icono('whatsapp')} Consultar</a>
    </article>`;
}

const diasLista = (g) => `
      <div class="cal-mini">
        <span class="cal-mini-top" aria-hidden="true"><i></i><i></i></span>
        <ul class="dias dias-cal" aria-label="Días">
          ${(() => { const f = semana(); return Object.entries(DIAS).map(([id, [ini, , nombre]]) =>
            `<li class="${g.dias.includes(id) ? 'si' : ''} ${id === HOY ? 'hoy-dia' : ''}" title="${nombre}"><small aria-hidden="true">${ini}</small><b aria-hidden="true">${f[id].getDate()}</b><span class="sr">${g.dias.includes(id) ? nombre : ''}</span></li>`).join(''); })()}
        </ul>
      </div>`;

function lista(s) {
  const grupos = filtrarGrupos(s.id, filtro);
  return grupos.length
    ? grupos.map((g, n) => tarjeta(g, s, n)).join('') + pieLista()
    : `<p class="vacio">${esc(H.vacio)}</p>`;
}

const pieLista = () => `
  <p class="nota-precios">${icono('check')} <span>Matrícula <b>${crc(MATRICULA)}</b> · ${esc(CONTENIDO.precios.iva)}${filtro.modalidad === 'competitiva' ? ` · ${esc(H.niveles)}` : ''}</span></p>`;

/*
 * Las edades, como columnas altas de colores (una por cada rango de edad, con Kiki creciendo de una a
 * otra): se toca la edad de la niña y su columna se agranda. Y los días, como la hoja de un calendario
 * con las fechas de esta semana.
 */
const COLORES_EDAD = ['#8DB31F', '#50BBB8', '#8A68B8', '#5E348B'];
// con menos columnas, colores bien distintos entre sí
const PALETA_EDAD = { 1: [1], 2: [1, 3], 3: [0, 1, 3], 4: [0, 1, 2, 3] };
const KIKIS = ['kiki-aro', 'kiki-saludo'];

function edades(s) {
  const r = rangos(filtrarGrupos(s.id, { modalidad: filtro.modalidad }));
  if (!r.length) return '';
  return `
    <div class="edades" role="group" aria-labelledby="t-edades">
      <div class="edades-cab">
        <p class="edades-titulo" id="t-edades">${esc(H.edadTitulo)}</p>
        <button class="chip" type="button" data-edad="" aria-pressed="${filtro.edad == null}">${esc(H.edadTodas)}</button>
      </div>
      <div class="edades-cols">
        ${r.map(([a, b], k) => `
        <button class="edad-col" type="button" data-edad="${a}" aria-pressed="${filtro.edad === a}" aria-label="${esc(rangoTexto(a, b))} años"
          style="--c:${COLORES_EDAD[(PALETA_EDAD[r.length] ?? [0, 1, 2, 3])[k % 4]]}; --k:${k}; --tam:${(0.62 + (0.38 * k) / Math.max(1, r.length - 1)).toFixed(2)}">
          <span class="ec-num">${b >= 99 ? `${a}+` : `${a}-${b}`}</span>
          <span class="ec-anos">años</span>
          <img class="ec-kiki ${k % 2 ? 'ec-espejo' : ''}" src="${img(KIKIS[k % 2])}" alt="" width="240" height="599" loading="lazy" decoding="async">
        </button>`).join('')}
      </div>
    </div>`;
}

/** Las fechas de esta semana (de lunes a sábado; el domingo ya muestra la semana que viene). */
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
function semana() {
  const hoy = new Date();
  const lunes = new Date(hoy);
  lunes.setDate(hoy.getDate() + (hoy.getDay() === 0 ? 1 : 1 - hoy.getDay()));
  return Object.fromEntries(Object.keys(DIAS).map((id, i) => {
    const f = new Date(lunes);
    f.setDate(lunes.getDate() + i);
    return [id, f];
  }));
}

function calendario(s) {
  const diasCon = new Set(filtrarGrupos(s.id, { modalidad: filtro.modalidad }).flatMap((g) => g.dias));
  const fechas = semana();
  const mes = MESES[fechas.lun.getMonth()];
  return `
    <div class="cal" role="group" aria-label="${esc(H.diaTitulo)}">
      <div class="cal-top">
        <span class="cal-aro" aria-hidden="true"></span><span class="cal-aro" aria-hidden="true"></span>
        <b>${mes}</b><small>${esc(H.estaSemana)}</small>
      </div>
      <div class="cal-dias">
        ${Object.entries(DIAS).map(([id, [, abr, nombre]]) => `
        <button class="cal-dia ${id === HOY ? 'es-hoy' : ''}" type="button" data-dia="${id}" aria-pressed="${filtro.dia === id}"
          aria-label="${nombre} ${fechas[id].getDate()}${diasCon.has(id) ? '' : ', sin clases'}" ${diasCon.has(id) ? '' : 'disabled'}>
          <small>${abr}</small><b>${fechas[id].getDate()}</b>${diasCon.has(id) ? '<i></i>' : ''}
        </button>`).join('')}
      </div>
      <p class="cal-pie"><i></i> ${esc(H.conClase)}</p>
    </div>`;
}

function filtros(s) {
  return `
    ${edades(s)}
    <div class="filtro-fila">
      <span class="filtro-label">${esc(H.diaTitulo)}</span>
      ${calendario(s)}
    </div>`;
}

/*
 * El menú de la sede (cuando ya hay una modalidad escogida): un botón a la par de la modalidad que abre
 * una hoja desde abajo (en compu, una tarjeta al centro) con Modalidades, Ubicación y Todos los horarios.
 */
function menuSede(s, m) {
  const op = (href, ic, [titulo, texto], k) => `
          <li style="--k:${k}"><a class="ms-op" href="${href}">
            <span class="ms-ic">${icono(ic)}</span>
            <span class="ms-txt"><b>${esc(titulo)}</b><small>${esc(texto)}</small></span>
            ${icono('derecha')}
          </a></li>`;
  return `
      <button class="btn ghost btn-chico ms-abrir" type="button" aria-haspopup="dialog" aria-controls="menuSede" data-menu-abrir>
        ${icono('menu')} ${esc(H.menu)}
      </button>
      <dialog class="menu-sede" id="menuSede" aria-labelledby="t-menu-sede">
        <div class="ms-hoja">
          <span class="ms-asa" aria-hidden="true"></span>
          <header class="ms-cab">
            <h2 id="t-menu-sede">${esc(H.menuTitulo.replace('{sede}', s.nombre))}</h2>
            <button class="ms-cerrar" type="button" aria-label="${esc(H.cerrar)}" data-menu-cerrar>${icono('cerrar')}</button>
          </header>
          <ul class="ms-lista">
            ${op(`#sede/${s.id}/modalidades`, 'aparatos', H.menuModalidades, 0)}
            ${op(`#sede/${s.id}/ubicacion`, 'pin', H.menuUbicacion, 1)}
            ${op(`#sede/${s.id}/horarios?modalidad=${m.id}`, 'calendario', H.menuTodos, 2)}
          </ul>
        </div>
      </dialog>`;
}

export const vistaHorarios = {
  id: 'horarios',
  nivel: 3,
  titulo: ({ sede }) => `Horarios · Sede ${getSede(sede).nombre}`,
  padre: ({ sede }) => [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`],
  entrar({ query }) {
    if (query.elegir && getModalidad(query.modalidad)) guardarModalidad(query.modalidad); // "Cambiarme a…" desde la hoja
    const m = getModalidad(query.modalidad) ? query.modalidad : modalidadElegida();
    if (m) filtro.modalidad = m;
    // ?solo=1 (desde la hoja de una modalidad): solo los horarios de esa modalidad, sin cambiar a la otra
    filtro.solo = Boolean(query.solo) && Boolean(getModalidad(query.modalidad));
    filtro.edad = null;
    filtro.dia = null;
  },
  html({ sede }) {
    const s = getSede(sede);
    if (filtro.solo) {
      const m = getModalidad(filtro.modalidad);
      const solo = `
      <div class="seg seg-solo" data-pos="0">
        <span class="tono-${m.color}" aria-current="true">${esc(m.horarios)}</span>
        <i class="seg-pastilla" aria-hidden="true"></i>
      </div>
      ${menuSede(s, m)}`;
      return `
      <div class="pagina">
        ${guia('horarios')}
        ${encabezado({ kicker: `Sede ${s.nombre}`, titulo: `${H.titulo} · ${m.horarios}`, texto: H.textoSolo, extra: solo })}
        <div class="filtros" data-filtros>${filtros(s)}</div>
        <div class="grupos" data-lista aria-live="polite">${lista(s)}</div>
      </div>`;
    }
    const seg = `
      <div class="seg" role="tablist" aria-label="Modalidad">
        ${MODALIDADES.map((m) =>
          `<button type="button" role="tab" data-mod="${m.id}" aria-selected="${filtro.modalidad === m.id}" class="tono-${m.color}">${esc(m.horarios)}</button>`).join('')}
        <i class="seg-pastilla" aria-hidden="true"></i>
      </div>`;
    return `
      <div class="pagina">
        ${guia('horarios')}
        ${encabezado({ kicker: `Sede ${s.nombre}`, titulo: H.titulo, texto: H.texto, extra: seg })}
        <div class="filtros" data-filtros>${filtros(s)}</div>
        <div class="grupos" data-lista aria-live="polite">${lista(s)}</div>
      </div>`;
  },
  montar(root, { sede }) {
    const s = getSede(sede);
    const seg = root.querySelector('.seg');
    const caja = root.querySelector('[data-lista]');
    const cajaFiltros = root.querySelector('[data-filtros]');
    if (!filtro.solo) seg.dataset.pos = MODALIDADES.findIndex((m) => m.id === filtro.modalidad);

    // el menú de la sede: se abre como hoja; se cierra con la X, tocando afuera, con Esc o al escoger
    const menu = root.querySelector('.menu-sede');
    const cerrarMenu = () => {
      if (!menu?.open) return;
      if (reducirMovimiento()) { menu.close(); return; }
      menu.classList.add('cerrando');
      setTimeout(() => { menu.classList.remove('cerrando'); menu.close(); }, 220);
    };
    root.querySelector('[data-menu-abrir]')?.addEventListener('click', () => menu.showModal());
    menu?.addEventListener('click', (e) => {
      if (e.target === menu || e.target.closest('[data-menu-cerrar]')) cerrarMenu();
    });
    menu?.addEventListener('cancel', (e) => { e.preventDefault(); cerrarMenu(); });

    const refrescar = (tambienFiltros) => {
      if (tambienFiltros) cajaFiltros.innerHTML = filtros(s);
      caja.classList.remove('cambio');
      void caja.offsetWidth;
      caja.innerHTML = lista(s);
      caja.classList.add('cambio');
    };

    seg.addEventListener('click', (e) => {
      if (filtro.solo) return;
      const b = e.target.closest('[data-mod]');
      if (!b || b.dataset.mod === filtro.modalidad) return;
      filtro.modalidad = b.dataset.mod;
      filtro.edad = null;
      filtro.dia = null;
      seg.querySelectorAll('[data-mod]').forEach((x) => x.setAttribute('aria-selected', String(x === b)));
      seg.dataset.pos = MODALIDADES.findIndex((m) => m.id === filtro.modalidad);
      refrescar(true);
    });

    // selector 1 día / 2 días: cambia la mensualidad con un conteo
    caja.addEventListener('click', (e) => {
      const b = e.target.closest('[data-precio]');
      if (!b || b.getAttribute('aria-pressed') === 'true') return;
      const seg = b.parentElement;
      seg.querySelectorAll('[data-precio]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      seg.dataset.pos = b.dataset.k;
      contarMonto(seg.parentElement.querySelector('[data-monto]'), Number(b.dataset.precio));
    });

    // edad y día: solo se marcan (sin volver a pintar los filtros, así las columnas crecen con su transición)
    cajaFiltros.addEventListener('click', (e) => {
      const edad = e.target.closest('[data-edad]');
      const dia = e.target.closest('[data-dia]');
      if (edad) {
        const n = edad.dataset.edad === '' ? null : Number(edad.dataset.edad);
        filtro.edad = filtro.edad === n ? null : n; // tocar la misma columna otra vez: todas las edades
        cajaFiltros.querySelectorAll('[data-edad]').forEach((b) =>
          b.setAttribute('aria-pressed', String(b.dataset.edad === '' ? filtro.edad == null : Number(b.dataset.edad) === filtro.edad)));
        if (n != null && filtro.edad === n && !reducirMovimiento()) {
          const kiki = edad.querySelector('.ec-kiki');
          kiki?.classList.remove('brinca');
          void kiki?.offsetWidth;
          kiki?.classList.add('brinca');
        }
      } else if (dia) {
        filtro.dia = filtro.dia === dia.dataset.dia ? null : dia.dataset.dia;
        cajaFiltros.querySelectorAll('[data-dia]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.dia === filtro.dia)));
      } else return;
      refrescar(false);
    });

    return () => { if (menu?.open) menu.close(); };
  },
};

/** Anima un monto de colones desde el valor actual hasta el nuevo. */
function contarMonto(el, fin) {
  const ini = Number(el.textContent.replace(/\D/g, '')) || 0;
  el.classList.remove('salta');
  void el.offsetWidth;
  el.classList.add('salta');
  if (reducirMovimiento()) { el.textContent = crc(fin); return; }
  const t0 = performance.now();
  const paso = (t) => {
    const p = Math.min(1, (t - t0) / 450);
    el.textContent = crc(Math.round((ini + (fin - ini) * (1 - (1 - p) ** 3)) / 100) * 100);
    if (p < 1) requestAnimationFrame(paso);
  };
  requestAnimationFrame(paso);
}
