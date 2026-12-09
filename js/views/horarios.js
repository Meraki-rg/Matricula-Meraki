import { CONTENIDO } from '../data/contenido.js';
import { DIAS } from '../data/grupos.js';
import { MODALIDADES } from '../data/modalidades.js';
import { MATRICULA } from '../config/constants.js';
import { abierto, edadTexto, filtrarGrupos, getGrupo, getModalidad, getSede, libres, ocupados, precioPorDias } from '../services/grupos.js';
import { crc, esc, whatsapp } from '../utils/format.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { diasDeGrupo, guardarDiasDeGrupo, diaElegido, edadElegida, guardarDia, guardarEdad, guardarModalidad, modalidadElegida } from '../services/eleccion.js';
import { colorEdad, HOY, MESES, rangoDe, rangos, semana, textoRango } from '../ui/edades.js';
import { crearHistoria, historiaHTML } from '../ui/historia-modalidad.js';
import { encabezado, guia } from './components.js';
import { icono } from './icons.js';

const H = CONTENIDO.horarios;

/** Filtros de la pantalla (se conservan mientras no se recargue la página). */
const filtro = { modalidad: 'recreativa', edad: null, dia: null, solo: false };


/*
 * Los horarios como el calendario de esta semana: una casilla grande por día (de lunes a sábado, a todo
 * lo ancho) y adentro las fichitas de las clases de ese día. Si dos clases caen el mismo día, quedan una
 * debajo de la otra en la casilla, como en un calendario. En el cel las casillas van una debajo de otra.
 */

/** La hora de un grupo ese día (si tiene horarios distintos por día, la de ese día). */
const horaDelDia = (g, dia) => g.tramos?.find((t) => t.dias.includes(dia))?.hora ?? g.hora;

/** "Martes y jueves" (los días del grupo, para "puede venir uno o ambos"). */
const nombresDias = (g) => {
  const n = g.dias.map((d) => DIAS[d][2].toLowerCase());
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)}` : n[0];
};

/** Los días marcados de un grupo de "uno o ambos días": lo que ya escogió (aunque sea ninguno), o el día de esta casilla. */
const diasMarcados = (g, dia) => {
  const guardados = diasDeGrupo(g.id);
  return Array.isArray(guardados) ? g.dias.filter((d) => guardados.includes(d)) : [dia];
};
const escogeDias = (g) => g.o && g.dias.length > 1 && g.precios;
const enlaceMatricula = (s, g, dias) =>
  `#sede/${s.id}/matricula?modalidad=${g.modalidad}&grupo=${g.id}${dias ? `&dias=${dias.join(',')}` : ''}`;
const etqDias = (n) => (n === 0 ? H.marqueDia : n === 1 ? 'al mes · por 1 día a la semana' : `al mes · por ${n} días a la semana`);

/** El botón Matricular de una ficha: sin días marcados queda apagado. */
const botonMatricular = (s, g, dias) => dias.length
  ? `<a class="btn btn-chico fc-btn" data-matricular="${g.id}" href="${enlaceMatricula(s, g, dias)}">Matricular ${icono('derecha')}</a>`
  : `<a class="btn btn-chico fc-btn" data-matricular="${g.id}" role="link" aria-disabled="true">Matricular ${icono('derecha')}</a>`;

/* "¿Qué días viene?": un cuadrito por día; el de esta casilla ya viene marcado en verde y el otro es opcional. */
function cuadritosDias(g, dia, marcados) {
  return `
            <fieldset class="fc-dias" data-grupo="${g.id}">
              <legend>${esc(H.queDias)}</legend>
              ${g.dias.map((d) => `
              <label class="fc-dia">
                <input type="checkbox" value="${d}" ${marcados.includes(d) ? 'checked' : ''}>
                <span class="fc-caja" aria-hidden="true">${icono('check')}</span>
                <span class="fc-dia-txt"><b>${DIAS[d][2]}</b><small>${esc(horaDelDia(g, d))}${d === dia ? '' : ` · ${esc(H.opcional)}`}</small></span>
              </label>`).join('')}
            </fieldset>`;
}

function ficha(g, s, dia, r, n) {
  const k = r.findIndex(([a, b]) => a === g.min && b === g.max);
  const color = k < 0 ? '#8A68B8' : colorEdad(r, k);
  const abre = abierto(g);
  const quedan = libres(g);
  const pct = Math.min(100, Math.round((ocupados(g) / g.cupo) * 100));
  const conDias = escogeDias(g) && abierto(g) && libres(g) > 0;
  const marcados = conDias ? diasMarcados(g, dia) : null;
  const precios = conDias
    ? `<p class="fc-precio"><b data-monto>${crc(precioPorDias(g, Math.max(1, marcados.length)))}</b></p><small data-etq>${etqDias(marcados.length)}</small>`
    : g.precios
    ? `<ul class="fc-precios">${g.precios.map(([etq, monto]) => `<li><span>${esc(etq)}</span><b>${crc(monto)}</b></li>`).join('')}</ul>`
    : `<p class="fc-precio"><b>${crc(g.precio)}</b></p>`;
  const accion = !abre
    ? `<p class="fc-nota">${icono('trofeo')} ${esc(H.nivel)}</p>
        <a class="btn btn-chico ghost fc-btn" href="${whatsapp(CONTENIDO.contacto.whatsapp, `Hola, quisiera información del ${g.nombre} competitivo en la sede de ${s.nombre}.`)}" target="_blank" rel="noopener">${icono('whatsapp')} Consultar</a>`
    : quedan
      ? `<div class="fc-cupos"><span class="meter"><i style="--w:${pct}%"></i></span><small>Quedan <b>${quedan}</b> de ${g.cupo} cupos</small></div>
        ${conDias ? cuadritosDias(g, dia, marcados) : ''}
        ${conDias ? botonMatricular(s, g, marcados) : `<a class="btn btn-chico fc-btn" data-matricular="${g.id}" href="${enlaceMatricula(s, g, null)}">Matricular ${icono('derecha')}</a>`}`
      : `<div class="fc-cupos"><span class="meter"><i class="full" style="--w:100%"></i></span><small><b>Grupo lleno</b></small></div>
        <a class="btn btn-chico ghost fc-btn" href="${whatsapp(CONTENIDO.contacto.whatsapp, `Hola, quisiera estar en lista de espera para ${g.nombre} (${s.nombre}).`)}" target="_blank" rel="noopener">${icono('whatsapp')} Lista de espera</a>`;
  return `
          <article class="hficha ${abre && !quedan ? 'lleno' : ''} ${conDias && !marcados.length ? 'sin-dias' : ''}" style="--c:${color}; --i:${n}">
            <p class="fc-hora">${icono('reloj')} ${esc(horaDelDia(g, dia))}</p>
            <h3>${esc(g.nombre)}</h3>
            <span class="fc-edad">${edadTexto(g)}</span>
            ${g.o && g.dias.length > 1 && !conDias ? `<p class="fc-o">Puede venir ${nombresDias(g)}, o solo uno</p>` : ''}
            <div class="fc-plata">${precios}${conDias ? '' : '<small>al mes</small>'}</div>
            ${accion}
          </article>`;
}

function lista(s) {
  const grupos = filtrarGrupos(s.id, filtro);
  if (!grupos.length) return `<p class="vacio">${esc(H.vacio)}</p>`;
  const r = rangos(filtrarGrupos(s.id, { modalidad: filtro.modalidad }));
  const f = semana();
  // todos los días se ven siempre; con un día escogido, los demás quedan en gris y se pueden tocar
  const todos = filtrarGrupos(s.id, { ...filtro, dia: null });
  const dias = Object.entries(DIAS);
  let n = 0;
  return `
      <section class="semana-cal ${filtro.dia ? 'un-dia' : ''}" aria-label="${esc(H.estaSemana)}">
        <div class="cal-top">
          <span class="cal-aro" aria-hidden="true"></span><span class="cal-aro" aria-hidden="true"></span>
          <b>${MESES[f.lun.getMonth()]}</b><small>${esc(H.estaSemana)}</small>
        </div>
        <div class="sc-dias">
          ${dias.map(([id, [, abr, nombre]]) => {
            const gs = todos.filter((g) => g.dias.includes(id));
            const otro = filtro.dia && id !== filtro.dia;
            const cls = [gs.length ? '' : 'vacio-dia', id === HOY ? 'es-hoy' : '', otro ? 'otro-dia' : '', filtro.dia === id ? 'elegido' : ''].join(' ');
            return `
          <div class="sc-dia ${cls}" role="group" aria-label="${nombre} ${f[id].getDate()}">
            <div class="sc-cab">
              <small>${abr}</small><b>${f[id].getDate()}</b>
              ${id === HOY ? `<em>${esc(H.hoy)}</em>` : ''}
            </div>
            <div class="sc-clases">
              ${!gs.length ? `<p class="sc-nada">${icono('cerrar')} ${esc(H.sinClases)}</p>`
                : otro ? `<button type="button" class="sc-ver" data-ver-dia="${id}"><b>${gs.length}</b> ${gs.length === 1 ? 'clase' : 'clases'} <span>${esc(H.verDia)} ${icono('derecha')}</span></button>`
                : gs.map((g) => ficha(g, s, id, r, n++)).join('')}
            </div>
          </div>`;
          }).join('')}
        </div>
      </section>` + pieLista();
}

const pieLista = () => `
  <p class="nota-precios">${icono('check')} <span>Matrícula <b>${crc(MATRICULA)}</b> · ${esc(CONTENIDO.precios.iva)}${filtro.modalidad === 'competitiva' ? ` · ${esc(H.niveles)}` : ''}</span></p>`;

/*
 * "Su búsqueda": la edad y el día que escogió en sus páginas, como dos tarjetitas que llevan a cambiarlos
 * (y una X para quitarlos). Las columnas de edades y el calendario viven en sus propias páginas.
 */
function busqueda(s) {
  const r = rangos(filtrarGrupos(s.id, { modalidad: filtro.modalidad }));
  const rg = filtro.edad == null ? null : rangoDe(filtro.edad, r);
  const edadTxt = filtro.edad == null ? H.edadTodas : rg ? textoRango(rg) : `${filtro.edad} años`;
  const diaTxt = filtro.dia ? `${DIAS[filtro.dia][2]} ${semana()[filtro.dia].getDate()}` : H.diaCualquiera;
  const q = `?modalidad=${filtro.modalidad}`;
  const chip = (href, ic, etq, txt, quitar) => `
        <div class="bq-chip ${quitar ? 'bq-lleno' : ''}">
          <a href="${href}"><span class="bq-ic">${icono(ic)}</span><span class="bq-txt"><small>${esc(etq)}</small><b>${esc(txt)}</b></span></a>
          ${quitar ? `<button type="button" class="bq-quitar" data-quitar="${quitar}" aria-label="${esc(H.quitar)}: ${esc(etq)}">${icono('cerrar')}</button>` : ''}
        </div>`;
  return `
    <div class="busqueda" role="group" aria-label="${esc(H.busqueda)}">
      <p class="filtro-label">${esc(H.busqueda)}</p>
      <div class="bq-chips">
        ${chip(`#sede/${s.id}/edad${q}`, 'sonrisa', H.edad, edadTxt, filtro.edad != null ? 'edad' : '')}
        ${chip(`#sede/${s.id}/dia${q}`, 'calendario', H.dia, diaTxt, filtro.dia ? 'dia' : '')}
      </div>
    </div>`;
}

const filtros = (s) => busqueda(s);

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
  titulo: ({ sede }) => `Horarios · Sede ${getSede(sede).nombre}`,
  padre: ({ sede }) => [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`],
  entrar({ query }) {
    if (query.elegir && getModalidad(query.modalidad)) guardarModalidad(query.modalidad); // "Cambiarme a…" desde la hoja
    const m = getModalidad(query.modalidad) ? query.modalidad : modalidadElegida();
    if (m) filtro.modalidad = m;
    // ?solo=1 (desde la hoja de una modalidad): solo los horarios de esa modalidad, sin cambiar a la otra
    filtro.solo = Boolean(query.solo) && Boolean(getModalidad(query.modalidad));
    filtro.edad = edadElegida();
    filtro.dia = diaElegido();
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
        <div class="horario-semana" data-lista aria-live="polite">${lista(s)}</div>
        <dialog class="menu-sede aviso-edad" aria-labelledby="t-aviso-edad" data-aviso-edad></dialog>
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
        <div class="horario-semana" data-lista aria-live="polite">${lista(s)}</div>
        <dialog class="menu-sede aviso-edad" aria-labelledby="t-aviso-edad" data-aviso-edad></dialog>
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

    // los cuadritos de los días: se recuerdan y cambian el precio y el enlace a la matrícula; sin ningún
    // día marcado, el botón Matricular se apaga
    caja.addEventListener('change', (e) => {
      const caja1 = e.target.closest('.fc-dias');
      if (!caja1) return;
      const g = getGrupo(caja1.dataset.grupo);
      const marcados = [...caja1.querySelectorAll('input:checked')].map((i) => i.value);
      const dias = g.dias.filter((d) => marcados.includes(d));
      guardarDiasDeGrupo(g.id, dias);
      // el mismo grupo sale en la casilla de cada uno de sus días: se actualizan todas
      for (const fs of caja.querySelectorAll(`.fc-dias[data-grupo="${g.id}"]`)) {
        fs.querySelectorAll('input').forEach((i) => { i.checked = dias.includes(i.value); });
        const f = fs.closest('.hficha');
        const monto = f.querySelector('[data-monto]');
        const nuevo = precioPorDias(g, Math.max(1, dias.length));
        if (Number(monto.textContent.replace(/\D/g, '')) !== nuevo) contarMonto(monto, nuevo);
        f.classList.toggle('sin-dias', !dias.length);
        f.querySelector('[data-etq]').textContent = etqDias(dias.length);
        const btn = f.querySelector('[data-matricular]');
        if (dias.length) {
          btn.href = enlaceMatricula(s, g, dias);
          btn.removeAttribute('aria-disabled');
          btn.removeAttribute('role');
        } else {
          btn.removeAttribute('href');
          btn.setAttribute('aria-disabled', 'true');
          btn.setAttribute('role', 'link');
        }
      }
    });

    // tocar otro día del calendario: se cambia a ese día
    caja.addEventListener('click', (e) => {
      const b = e.target.closest('[data-ver-dia]');
      if (!b) return;
      filtro.dia = b.dataset.verDia;
      guardarDia(filtro.dia);
      refrescar(true);
    });

    // quitar la edad o el día de la búsqueda
    cajaFiltros.addEventListener('click', (e) => {
      const q = e.target.closest('[data-quitar]');
      if (!q) return;
      if (q.dataset.quitar === 'edad') { filtro.edad = null; guardarEdad(null); } else { filtro.dia = null; guardarDia(null); }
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
