import { CONTENIDO } from '../data/contenido.js';
import { DIAS } from '../data/grupos.js';
import { MODALIDADES } from '../data/modalidades.js';
import { MATRICULA } from '../config/constants.js';
import { abierto, diasTexto, edadTexto, escogeDias, filtrarGrupos, getGrupo, getModalidad, getSede, horaDelDia, libres, nombresDeDias, ocupados, opcionesDias, precioPorDias } from '../services/grupos.js';
import { crc, esc, whatsapp } from '../utils/format.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { edadElegida, guardarEdad, guardarModalidad, guardarTipo, modalidadElegida } from '../services/eleccion.js';
import { colorEdad, rangoDe, rangos, textoRango } from '../ui/edades.js';
import { crearHistoria, historiaHTML } from '../ui/historia-modalidad.js';
import { avisoPromocion, caminoActual, encabezado, guia } from './components.js';
import { icono } from './icons.js';

const H = CONTENIDO.horarios;

/*
 * Filtros de la pantalla (se conservan mientras no se recargue la página).
 * tipo (solo Competitiva): 'nueva' → solo los grupos de las nuevas (Pre Nivel y Nivel 1), por edad;
 * 'nivel' → ya entrena: el nivel que escogió (grupo), o todos los niveles si no escogió.
 */
const filtro = { modalidad: 'recreativa', edad: null, solo: false, tipo: null, grupo: null };
const esComp = () => filtro.modalidad === 'competitiva';
const tipo = () => (esComp() ? filtro.tipo : null);

/*
 * Los horarios como fichas, una al lado de la otra (sin calendario). Cada forma de matricular es su
 * propia ficha: en los grupos de "uno o ambos días" sale una para cada día solo y otra para los dos
 * (solo miércoles · solo viernes · miércoles y viernes), cada una con su precio y su botón Escoger (que lleva a la matrícula).
 */
const enlaceMatricula = (s, g, dias) =>
  `#sede/${s.id}/matricula?modalidad=${g.modalidad}&grupo=${g.id}${escogeDias(g) ? `&dias=${dias.join(',')}` : ''}${g.modalidad === 'competitiva' && tipo() ? `&tipo=${tipo()}` : ''}`;

/** "Solo miércoles" o "Miércoles y viernes": la opción de días de una ficha. */
const nombreOpcion = (g, dias) => (dias.length === 1 ? `Solo ${DIAS[dias[0]][2].toLowerCase()}` : nombresDeDias(dias));

/** Las horas de la clase en esos días: una línea (o una por día, si cada día tiene su hora). */
const horas = (g, dias) => {
  const filas = g.tramos
    ? g.tramos.map((t) => [t.hora, t.dias.filter((d) => dias.includes(d))]).filter(([, ds]) => ds.length)
    : [[g.hora, dias]];
  return `<ul class="fc-horas">${filas.map(([hora, ds]) => `<li>${icono('reloj')} <span>${esc(hora)} <small>· ${esc(diasTexto(ds))}</small></span></li>`).join('')}</ul>`;
};

function ficha(g, dias, s, r, n) {
  const k = r.findIndex(([a, b]) => a === g.min && b === g.max);
  const color = k < 0 ? '#8A68B8' : colorEdad(r, k);
  const abre = abierto(g);
  const quedan = libres(g);
  const pct = g.cupo ? Math.min(100, Math.round((ocupados(g) / g.cupo) * 100)) : 100;
  const opcion = escogeDias(g);
  const id = `fc-${g.id}-${dias.join('-')}`;
  const veces = dias.length === 1 ? '1 día a la semana' : `${dias.length} días a la semana`;
  // los niveles (de Nivel 2 en adelante) también se matriculan: en la matrícula se confirma que ya está en ese nivel
  const nota = abre || tipo() === 'nivel' ? '' : `<p class="fc-nota">${icono('trofeo')} ${esc(H.nivel)}</p>`;
  const accion = nota + (quedan
      ? `<div class="fc-cupos"><span class="meter"><i style="--w:${pct}%"></i></span><small>Quedan <b>${quedan}</b> de ${g.cupo} cupos</small></div>
        <a class="btn fc-btn" href="${enlaceMatricula(s, g, dias)}">${esc(H.escoger)} ${icono('derecha')}</a>
        ${conPrueba() ? `<button type="button" class="btn ghost fc-prueba" data-prueba="${g.id}" data-dias="${dias.join(',')}" aria-haspopup="dialog">${icono('estrella')} ${esc(H.prueba.boton)}</button>` : ''}`
      : `<div class="fc-cupos"><span class="meter"><i class="full" style="--w:100%"></i></span><small><b>Grupo lleno</b></small></div>
        <a class="btn ghost fc-btn" href="${whatsapp(CONTENIDO.contacto.whatsapp, `Hola, quisiera estar en lista de espera para ${g.nombre} (${s.nombre}).`)}" target="_blank" rel="noopener">${icono('whatsapp')} Lista de espera</a>`);
  return `
          <article role="listitem" class="hficha ${!quedan ? 'lleno' : ''} ${opcion ? 'fc-opcion' : ''}" style="--c:${color}; --i:${n}" aria-labelledby="${id}">
            <div class="fc-cab">
              <h3 id="${id}">${esc(g.nombre)}${opcion ? `<span class="sr">: ${esc(nombreOpcion(g, dias))}</span>` : ''}</h3>
              <p class="fc-edad">${edadTexto(g)}</p>
              ${opcion ? `<p class="fc-dias-op" aria-hidden="true">${icono('calendario')} ${esc(nombreOpcion(g, dias))}</p>` : ''}
              <ul class="fc-semana" aria-label="Días: ${esc(diasTexto(dias))}">
                ${Object.entries(DIAS).map(([d, [ini]]) => `<li class="${dias.includes(d) ? 'si' : ''}" aria-hidden="true">${ini}</li>`).join('')}
              </ul>
            </div>
            ${horas(g, dias)}
            ${g.horas ? `<p class="fc-o">${esc(g.horas)}</p>` : ''}
            <div class="fc-plata"><p class="fc-precio"><b>${crc(precioPorDias(g, dias.length))}</b></p><small>al mes${opcion ? ` · ${veces}` : ''}</small></div>
            ${accion}
          </article>`;
}

/** Los grupos que se ven: por modalidad y edad; en Competitiva, según si es nueva o ya entrena (y su nivel). */
const gruposVisibles = (s) => filtrarGrupos(s.id, {
  modalidad: filtro.modalidad,
  edad: tipo() === 'nivel' ? null : filtro.edad,
  soloIngreso: tipo() === 'nueva',
}).filter((g) => tipo() !== 'nivel' || !filtro.grupo || g.id === filtro.grupo);

/* La clase de prueba: solo para quien entra por «Es mi primera vez» (no para las que ya entrenan). */
const conPrueba = () => caminoActual() === 'nuevo' && tipo() !== 'nivel';

/** La ventanita para agendar la clase de prueba de un grupo (en esos días). */
function pruebaHTML(s, g, dias) {
  const P = H.prueba;
  const m = getModalidad(g.modalidad);
  return `
        <div class="ms-hoja">
          <span class="ms-asa" aria-hidden="true"></span>
          <header class="ms-cab">
            <h2 id="t-prueba">${esc(P.titulo)}</h2>
            <button class="ms-cerrar" type="button" aria-label="${esc(H.cerrar)}" data-prueba-cerrar>${icono('cerrar')}</button>
          </header>
          <p class="ae-texto">${esc(P.texto)}</p>
          <p class="pr-grupo">${icono('aparatos')} <span><b>${esc(g.nombre)}</b> · ${esc(m.nombre)} · Sede ${esc(s.nombre)}</span></p>
          <fieldset class="pr-dias">
            <legend class="mini">${esc(P.dia)}</legend>
            ${dias.map((d, k) => `
            <label class="pr-dia"><input type="radio" name="prDia" value="${d}" ${k === 0 ? 'checked' : ''}><span><b>${DIAS[d][2]}</b><small>${esc(horaDelDia(g, d))}</small></span></label>`).join('')}
          </fieldset>
          <div class="pr-campos">
            <label>${esc(P.nombre)} *<input type="text" name="prNombre" autocomplete="off" required></label>
            <label>${esc(P.edad)} *<input type="number" name="prEdad" min="2" max="99" inputmode="numeric" required></label>
          </div>
          <p class="pr-falta" role="alert" hidden>${esc(P.falta)}</p>
          <a class="btn pr-enviar" data-prueba-enviar data-grupo="${g.id}" target="_blank" rel="noopener">${icono('whatsapp')} ${esc(P.enviar)}</a>
          <p class="pr-nota">${esc(P.nota)}</p>
        </div>`;
}

/** El mensaje de WhatsApp con lo que escogió en la ventanita. */
function mensajePrueba(s, caja) {
  const g = getGrupo(caja.querySelector('[data-prueba-enviar]').dataset.grupo);
  const d = caja.querySelector('[name=prDia]:checked')?.value ?? g.dias[0];
  const nombre = caja.querySelector('[name=prNombre]').value.trim();
  const edad = caja.querySelector('[name=prEdad]').value.trim();
  const quien = ` para ${nombre} (${edad} años)`;
  return H.prueba.mensaje.replace('{quien}', quien).replace('{grupo}', g.nombre).replace('{modalidad}', getModalidad(g.modalidad).nombre)
    .replace('{sede}', s.nombre).replace('{dia}', DIAS[d][2].toLowerCase()).replace('{hora}', horaDelDia(g, d));
}

function lista(s) {
  const fichas = gruposVisibles(s).flatMap((g) => opcionesDias(g).map((dias) => [g, dias]));
  if (!fichas.length) return `<p class="vacio">${esc(H.vacio)}</p>`;
  const r = rangos(filtrarGrupos(s.id, { modalidad: filtro.modalidad }));
  return `${conPrueba() ? `
      <p class="prueba-aviso">${icono('estrella')} <span>${esc(H.prueba.aviso)}</span></p>` : ''}
      <div class="fichas ${fichas.length === 1 ? 'una' : ''}" role="list">
        ${fichas.map(([g, dias], n) => ficha(g, dias, s, r, n)).join('')}
      </div>
      ${fichas.length > 1 ? `<p class="fichas-pista">${esc(H.desliza)} ${icono('derecha')}</p>` : ''}` + pieLista();
}

const pieLista = () => `${avisoPromocion()}
  <p class="nota-precios">${icono('check')} <span>Matrícula <b>${crc(MATRICULA)}</b> · ${esc(CONTENIDO.precios.iva)}</span></p>`;

/*
 * "Su búsqueda": la edad que escogió (o, si ya entrena en competitiva, su nivel), como una tarjetita
 * que lleva a cambiarla (y una X para quitar la edad).
 */
function busqueda(s) {
  const q = `?modalidad=${filtro.modalidad}`;
  const chip = (href, ic, etq, txt, quitar, lleno = quitar) => `
        <div class="bq-chip ${lleno ? 'bq-lleno' : ''}">
          <a href="${href}"><span class="bq-ic">${icono(ic)}</span><span class="bq-txt"><small>${esc(etq)}</small><b>${esc(txt)}</b></span></a>
          ${quitar ? `<button type="button" class="bq-quitar" data-quitar="${quitar}" aria-label="${esc(H.quitar)}: ${esc(etq)}">${icono('cerrar')}</button>` : ''}
        </div>`;
  if (tipo() === 'nivel') {
    const g = filtro.grupo ? getGrupo(filtro.grupo) : null;
    return `
    <div class="busqueda" role="group" aria-label="${esc(H.busqueda)}">
      <p class="filtro-label">${esc(H.busqueda)}</p>
      <div class="bq-chips">${chip(`#sede/${s.id}/niveles?modalidad=competitiva`, 'trofeo', H.nivelEtq, g ? g.nombre : H.nivelChip, '', true)}</div>
    </div>`;
  }
  const r = rangos(filtrarGrupos(s.id, { modalidad: filtro.modalidad, soloIngreso: tipo() === 'nueva' }));
  const rg = filtro.edad == null ? null : rangoDe(filtro.edad, r);
  const edadTxt = filtro.edad == null ? H.edadTodas : rg ? textoRango(rg) : `${filtro.edad} años`;
  return `
    <div class="busqueda" role="group" aria-label="${esc(H.busqueda)}">
      <p class="filtro-label">${esc(H.busqueda)}</p>
      <div class="bq-chips">
        ${chip(`#sede/${s.id}/edad${q}`, 'sonrisa', H.edad, edadTxt, filtro.edad != null ? 'edad' : '')}
      </div>
    </div>`;
}


// con una sola modalidad (el recorrido), la edad o el nivel van como dato a la par de la modalidad
const filtros = (s) => (filtro.solo ? '' : busqueda(s));

/** La edad (o el nivel) que escogió, como dato a la par de la modalidad: informa, no es un botón. */
function datoSolo(s) {
  if (tipo() === 'nivel') {
    const g = filtro.grupo ? getGrupo(filtro.grupo) : null;
    return `${icono('trofeo')}<span><small>${esc(H.nivelEtq)}</small><b>${esc(g ? g.nombre : H.nivelChip)}</b></span>`;
  }
  const r = rangos(filtrarGrupos(s.id, { modalidad: filtro.modalidad, soloIngreso: tipo() === 'nueva' }));
  const rg = filtro.edad == null ? null : rangoDe(filtro.edad, r);
  const txt = filtro.edad == null ? H.edadTodas : rg ? textoRango(rg) : `${filtro.edad} años`;
  return `${icono('sonrisa')}<span><small>${esc(H.edad)}</small><b>${esc(txt)}</b></span>`;
}

/*
 * El menú de la sede (cuando ya hay una modalidad escogida): un botón a la par de la modalidad que abre
 * una hoja desde abajo (en compu, una tarjeta al centro) con Modalidades, Ubicación y Todos los horarios.
 * Modalidades no se va de la página: abre encima la hoja de la modalidad (la misma de la sección
 * Modalidades, que va escondida en .hoja-sola) y al cerrarla sigue a la vista el menú.
 */
function menuSede(s, m) {
  const op = (href, ic, [titulo, texto], k, extra = '') => `
          <li style="--k:${k}"><a class="ms-op" href="${href}" ${extra}>
            <span class="ms-ic">${icono(ic)}</span>
            <span class="ms-txt"><b>${esc(titulo)}</b><small>${esc(texto)}</small></span>
            ${icono('derecha')}
          </a></li>`;
  return `
      <dialog class="menu-sede" id="menuSede" aria-labelledby="t-menu-sede">
        <div class="ms-hoja">
          <span class="ms-asa" aria-hidden="true"></span>
          <header class="ms-cab">
            <h2 id="t-menu-sede">${esc(H.menuTitulo.replace('{sede}', s.nombre))}</h2>
            <button class="ms-cerrar" type="button" aria-label="${esc(H.cerrar)}" data-menu-cerrar>${icono('cerrar')}</button>
          </header>
          <ul class="ms-lista">
            ${op(`#sede/${s.id}/modalidades`, 'aparatos', H.menuModalidades, 0, `data-ver-modalidad="${m.id}" aria-haspopup="dialog"`)}
            ${op(`#sede/${s.id}/ubicacion`, 'pin', H.menuUbicacion, 1)}
            ${op(`#sede/${s.id}/horarios?modalidad=${m.id}`, 'calendario', H.menuTodos, 2)}
          </ul>
        </div>
      </dialog>
      <div class="hoja-sola">${historiaHTML()}</div>`;
}

/*
 * La ventanita de "esa edad no tiene grupos en esta modalidad": por ejemplo, escogió 3–5 años en
 * Recreativa y se cambió a Competitiva (que es desde los 5). Así no llega a la matrícula sin horarios.
 * Ofrece volver a la modalidad que sí tiene grupos para esa edad, escoger otra edad o ver todas.
 */
const conGrupos = (s, modalidad, edad) => filtrarGrupos(s.id, { modalidad, edad, soloIngreso: true }).length > 0;

function avisoEdadHTML(s) {
  const m = getModalidad(filtro.modalidad);
  const otra = MODALIDADES.find((x) => x.id !== m.id && conGrupos(s, x.id, filtro.edad));
  const rg = rangoDe(filtro.edad, rangos(filtrarGrupos(s.id, { modalidad: otra?.id ?? m.id })));
  const edad = rg ? textoRango(rg) : `${filtro.edad} años`;
  const desde = Math.min(...filtrarGrupos(s.id, { modalidad: m.id, soloIngreso: true }).map((g) => g.min ?? 99));
  const t = (x) => x.replaceAll('{modalidad}', m.nombre).replaceAll('{sede}', s.nombre).replaceAll('{edad}', edad);
  const op = (attrs, ic, [titulo, texto], k, otraM = m) => `
          <li style="--k:${k}"><${attrs.startsWith('href') ? 'a' : 'button type="button"'} class="ms-op" ${attrs}>
            <span class="ms-ic">${icono(ic)}</span>
            <span class="ms-txt"><b>${esc(t(titulo).replaceAll(m.nombre, otraM.nombre))}</b><small>${esc(t(texto))}</small></span>
            ${icono('derecha')}
          </${attrs.startsWith('href') ? 'a' : 'button'}></li>`;
  return `
        <div class="ms-hoja">
          <span class="ms-asa" aria-hidden="true"></span>
          <header class="ms-cab">
            <h2 id="t-aviso-edad">${esc(t(H.edadNoTitulo))}</h2>
            <button class="ms-cerrar" type="button" aria-label="${esc(H.cerrar)}" data-aviso="cerrar">${icono('cerrar')}</button>
          </header>
          <p class="ae-texto">${esc(t(H.edadNoTexto).replace('{desde}', filtro.edad < desde && desde < 99 ? t(H.edadNoDesde).replace('{n}', desde) : ''))}</p>
          <ul class="ms-lista">
            ${otra ? op(filtro.solo ? `href="#sede/${s.id}/horarios?modalidad=${otra.id}"` : `data-aviso="volver" data-a-mod="${otra.id}"`, 'aparatos', H.edadNoQuedarme, 0, otra) : ''}
            ${op(`href="#sede/${s.id}/edad?modalidad=${m.id}"`, 'sonrisa', H.edadNoCambiar, 1)}
            ${op('data-aviso="todas"', 'calendario', H.edadNoTodas, 2)}
          </ul>
        </div>`;
}

export const vistaHorarios = {
  id: 'horarios',
  nivel: 3,
  titulo: ({ sede }) => `Horarios · Sede ${getSede(sede).nombre} · Info Meraki`,
  padre: ({ sede }) => [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`],
  entrar({ query }) {
    if (query.elegir && getModalidad(query.modalidad)) guardarModalidad(query.modalidad); // "Cambiarme a…" desde la hoja
    const m = getModalidad(query.modalidad) ? query.modalidad : modalidadElegida();
    if (m) filtro.modalidad = m;
    // ?solo=1 (desde la hoja de una modalidad): solo los horarios de esa modalidad, sin cambiar a la otra
    filtro.solo = Boolean(query.solo) && Boolean(getModalidad(query.modalidad));
    filtro.edad = edadElegida();
    // Competitiva: ¿nueva o ya entrena? (viene de la pantalla de nivel o de la edad)
    filtro.tipo = ['nueva', 'nivel'].includes(query.tipo) ? query.tipo : null;
    if (filtro.tipo) guardarTipo(filtro.tipo);
    // ya entrena: el nivel que escogió (en la pantalla de niveles)
    filtro.grupo = filtro.tipo === 'nivel' && getGrupo(query.grupo)?.modalidad === 'competitiva' ? query.grupo : null;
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
      <p class="hd-dato" data-dato>${datoSolo(s)}</p>
      ${menuSede(s, m)}`;
      return `
      <div class="pagina">
        ${guia('horarios')}
        ${encabezado({ kicker: `Sede ${s.nombre}`, titulo: `${H.titulo} · ${m.horarios}`, texto: tipo() === 'nivel' ? H.textoNivel : H.textoSolo, extra: solo })}
        <div class="filtros" data-filtros>${filtros(s)}</div>
        <div class="horario-fichas" data-lista aria-live="polite">${lista(s)}</div>
        <dialog class="menu-sede aviso-edad" aria-labelledby="t-aviso-edad" data-aviso-edad></dialog>
        <dialog class="menu-sede prueba" aria-labelledby="t-prueba" data-prueba-caja></dialog>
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
        <div class="horario-fichas" data-lista aria-live="polite">${lista(s)}</div>
        <dialog class="menu-sede aviso-edad" aria-labelledby="t-aviso-edad" data-aviso-edad></dialog>
        <dialog class="menu-sede prueba" aria-labelledby="t-prueba" data-prueba-caja></dialog>
      </div>`;
  },
  montar(root, { sede }) {
    const s = getSede(sede);
    const seg = root.querySelector('.seg');
    const caja = root.querySelector('[data-lista]');
    const cajaFiltros = root.querySelector('[data-filtros]');
    if (!filtro.solo) seg.dataset.pos = MODALIDADES.findIndex((m) => m.id === filtro.modalidad);

    // la clase de prueba: el botón de cada ficha abre la ventanita; el enlace de WhatsApp lleva lo escogido
    const prueba = root.querySelector('[data-prueba-caja]');
    const cerrarPrueba = () => {
      if (!prueba.open) return;
      if (reducirMovimiento()) { prueba.close(); return; }
      prueba.classList.add('cerrando');
      setTimeout(() => { prueba.classList.remove('cerrando'); prueba.close(); }, 220);
    };
    const enlacePrueba = () => {
      const a = prueba.querySelector('[data-prueba-enviar]');
      if (a) a.href = whatsapp(CONTENIDO.contacto.whatsapp, mensajePrueba(s, prueba));
    };
    caja.addEventListener('click', (e) => {
      const b = e.target.closest('[data-prueba]');
      if (!b) return;
      prueba.innerHTML = pruebaHTML(s, getGrupo(b.dataset.prueba), b.dataset.dias.split(','));
      enlacePrueba();
      prueba.showModal();
    });
    // el nombre y la edad son obligatorios: así la academia ya sabe quién viene cuando le escriben
    const faltaPrueba = () => [...prueba.querySelectorAll('[name=prNombre], [name=prEdad]')].find((i) => !i.value.trim());
    const alEscribir = () => {
      enlacePrueba();
      const aviso = prueba.querySelector('.pr-falta');
      if (aviso && !faltaPrueba()) aviso.hidden = true;
    };
    prueba.addEventListener('input', alEscribir);
    prueba.addEventListener('change', alEscribir);
    prueba.addEventListener('click', (e) => {
      if (e.target === prueba || e.target.closest('[data-prueba-cerrar]')) cerrarPrueba();
      else if (e.target.closest('[data-prueba-enviar]')) {
        const falta = faltaPrueba();
        if (falta) {
          e.preventDefault();
          prueba.querySelector('.pr-falta').hidden = false;
          falta.focus();
          return;
        }
        enlacePrueba();
        setTimeout(cerrarPrueba, 300);
      }
    });
    prueba.addEventListener('cancel', (e) => { e.preventDefault(); cerrarPrueba(); });

    // el menú de la sede: se abre como hoja; se cierra con la X, tocando afuera, con Esc o al escoger
    const menu = root.querySelector('.menu-sede');
    const cerrarMenu = () => {
      if (!menu?.open) return;
      if (reducirMovimiento()) { menu.close(); return; }
      menu.classList.add('cerrando');
      setTimeout(() => { menu.classList.remove('cerrando'); menu.close(); }, 220);
    };
    root.querySelector('[data-menu-abrir]')?.addEventListener('click', () => menu.showModal());
    const secHoja = root.querySelector('.hoja-sola [data-historia]');
    const historia = secHoja ? crearHistoria(secHoja, { sede: s, soloHoja: true }) : null;
    // un botón de la hoja que lleva a esta misma pantalla: solo cierra la hoja y el menú
    secHoja?.addEventListener('click', (e) => {
      const a = e.target.closest('a[href^="#"]');
      if (!a || a.getAttribute('href') !== location.hash) return;
      e.preventDefault();
      historia.cerrar();
      cerrarMenu();
    });
    menu?.addEventListener('click', (e) => {
      const ver = e.target.closest('[data-ver-modalidad]');
      if (ver && historia) {
        e.preventDefault();
        historia.elegir(ver.dataset.verModalidad);
        return;
      }
      if (e.target === menu || e.target.closest('[data-menu-cerrar]')) cerrarMenu();
    });
    menu?.addEventListener('cancel', (e) => { e.preventDefault(); cerrarMenu(); });

    const refrescar = (tambienFiltros) => {
      if (tambienFiltros) cajaFiltros.innerHTML = filtros(s);
      const dato = root.querySelector('[data-dato]');
      if (dato) dato.innerHTML = datoSolo(s);
      caja.classList.remove('cambio');
      void caja.offsetWidth;
      caja.innerHTML = lista(s);
      caja.classList.add('cambio');
    };

    // si la edad escogida no tiene grupos en esta modalidad, la ventanita de aviso
    const aviso = root.querySelector('[data-aviso-edad]');
    let tAviso = 0;
    const cerrarAviso = () => {
      if (!aviso.open) return;
      if (reducirMovimiento()) { aviso.close(); return; }
      aviso.classList.add('cerrando');
      setTimeout(() => { aviso.classList.remove('cerrando'); aviso.close(); }, 220);
    };
    const revisarEdad = (espera = 0) => {
      clearTimeout(tAviso);
      if (filtro.edad == null || conGrupos(s, filtro.modalidad, filtro.edad)) return;
      tAviso = setTimeout(() => {
        aviso.innerHTML = avisoEdadHTML(s);
        if (!aviso.open) aviso.showModal();
      }, reducirMovimiento() ? 0 : espera);
    };
    const cambiarModalidad = (id) => {
      filtro.modalidad = id;
      seg.querySelectorAll('[data-mod]').forEach((x) => x.setAttribute('aria-selected', String(x.dataset.mod === id)));
      seg.dataset.pos = MODALIDADES.findIndex((m) => m.id === id);
    };
    aviso.addEventListener('click', (e) => {
      const b = e.target.closest('[data-aviso]');
      if (e.target === aviso || b?.dataset.aviso === 'cerrar') return cerrarAviso();
      if (b?.dataset.aviso === 'volver') {
        if (modalidadElegida() === filtro.modalidad) guardarModalidad(b.dataset.aMod);
        cambiarModalidad(b.dataset.aMod);
        refrescar(true);
        cerrarAviso();
      } else if (b?.dataset.aviso === 'todas') {
        filtro.edad = null;
        guardarEdad(null);
        refrescar(true);
        cerrarAviso();
      }
    });
    aviso.addEventListener('cancel', (e) => { e.preventDefault(); cerrarAviso(); });
    revisarEdad(500);

    seg.addEventListener('click', (e) => {
      if (filtro.solo) return;
      const b = e.target.closest('[data-mod]');
      if (!b || b.dataset.mod === filtro.modalidad) return;
      cambiarModalidad(b.dataset.mod);
      refrescar(true);
      revisarEdad(350);
    });

    // quitar la edad de la búsqueda
    cajaFiltros.addEventListener('click', (e) => {
      const q = e.target.closest('[data-quitar]');
      if (!q) return;
      filtro.edad = null;
      guardarEdad(null);
      refrescar(true);
    });

    return () => {
      clearTimeout(tAviso);
      if (aviso.open) aviso.close();
      historia?.destruir();
      if (menu?.open) menu.close();
    };
  },
};
