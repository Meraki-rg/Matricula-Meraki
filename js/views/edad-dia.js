import { CONTENIDO } from '../data/contenido.js';
import { DIAS } from '../data/grupos.js';
import { diaElegido, edadElegida, guardarDia, guardarEdad, modalidadElegida } from '../services/eleccion.js';
import { filtrarGrupos, getModalidad, getSede } from '../services/grupos.js';
import { colorEdad, columnasEdad, HOY, medirEstaturas, puntosEdad, kikiHTML, MESES, numRango, rangoDe, rangos, semana, tamKiki, textoRango } from '../ui/edades.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { esc } from '../utils/format.js';
import { encabezado, guia } from './components.js';
import { icono } from './icons.js';

/*
 * El recorrido después de escoger la sede, una cosa por pantalla para que no se sature:
 *   #sede/:id/edad          → las columnas de edades, grandotas
 *   #sede/:id/edad?e=5      → "¡Perfecto!": confirma la edad (como la de la modalidad)
 *   #sede/:id/dia           → el calendario de la semana, pensado para el cel
 *   y de ahí a #sede/:id/horarios, que junta todo.
 * La modalidad viene en ?modalidad= o es la que escogió.
 */
const T = CONTENIDO.edadDia;

const modDe = (query = {}) => getModalidad(query.modalidad) ?? getModalidad(modalidadElegida()) ?? getModalidad('recreativa');
const conMod = (m) => `modalidad=${m.id}`;
const kicker = (s, m) => `Sede ${s.nombre} · ${m.horarios}`;
const espera = (ms) => (reducirMovimiento() ? 0 : ms);

/** Un brinquito de Kiki en la columna tocada. */
function brinca(col) {
  const kiki = col.querySelector('.ec-kiki');
  if (!kiki || reducirMovimiento()) return;
  kiki.classList.remove('brinca');
  void kiki.offsetWidth;
  kiki.classList.add('brinca');
}

// ── Edad: las columnas ──
export const vistaEdad = {
  id: 'edad',
  nivel: 3,
  titulo: ({ sede }) => `Edad · Sede ${getSede(sede).nombre}`,
  padre: ({ sede }) => [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`],
  html({ sede, query }) {
    const s = getSede(sede);
    const m = modDe(query);
    const r = rangos(filtrarGrupos(s.id, { modalidad: m.id }));
    return `
      <div class="pagina pagina-edad">
        ${guia('edad')}
        ${encabezado({ kicker: kicker(s, m), titulo: T.edadTitulo, texto: T.edadTexto })}
        <div class="edades edades-grande" role="group" aria-label="${esc(T.edadTitulo)}">
          ${columnasEdad(r, edadElegida())}
          ${puntosEdad(r)}
          <p class="edades-desliza" aria-hidden="true">${icono('izquierda')} ${esc(T.desliza)} ${icono('derecha')}</p>
        </div>
        <a class="edad-saltar" href="#sede/${s.id}/dia?${conMod(m)}" data-todas>${esc(T.todas)} ${icono('derecha')}</a>
      </div>`;
  },
  montar(root, { sede, query }) {
    const m = modDe(query);
    let t = 0;
    const fila = root.querySelector('.edades-cols');
    // en el cel las columnas se deslizan de lado: la que ya había escogido queda al centro
    const deslizable = () => fila.scrollWidth > fila.clientWidth + 4;
    const centrar = (col, suave) => {
      fila.scrollTo({ left: col.offsetLeft - (fila.clientWidth - col.offsetWidth) / 2, behavior: suave && !reducirMovimiento() ? 'smooth' : 'instant' });
    };
    const marcada = root.querySelector('.edad-col[aria-pressed=true]');
    if (marcada && deslizable()) centrar(marcada, false);
    const dejarDeMedir = medirEstaturas(root);

    const alTocar = (e) => {
      if (e.target.closest('[data-todas]')) { guardarEdad(null); return; }
      const col = e.target.closest('.edad-col');
      if (!col) return;
      // tocar una columna que se asoma de lado (en el cel) primero la trae al centro
      if (deslizable()) {
        const f = fila.getBoundingClientRect();
        const c = col.getBoundingClientRect();
        const visible = (Math.min(c.right, f.right) - Math.max(c.left, f.left)) / c.width;
        if (visible < 0.85) { centrar(col, true); return; }
      }
      guardarEdad(col.dataset.edad);
      root.querySelectorAll('.edad-col').forEach((b) => b.setAttribute('aria-pressed', String(b === col)));
      brinca(col);
      clearTimeout(t);
      t = setTimeout(() => { location.hash = `#sede/${sede}/edad?${conMod(m)}&e=${col.dataset.edad}`; }, espera(650));
    };
    root.addEventListener('click', alTocar);
    return () => { clearTimeout(t); dejarDeMedir(); root.removeEventListener('click', alTocar); };
  },
};

// ── "¡Perfecto!": la edad confirmada ──
export const vistaEdadOk = {
  id: 'edad-ok',
  nivel: 3.5,
  titulo: ({ sede }) => `Edad confirmada · Sede ${getSede(sede).nombre}`,
  padre: ({ sede, query }) => [`#sede/${sede}/edad?${conMod(modDe(query))}`, 'Edad'],
  entrar({ query }) { guardarEdad(Number(query.e)); },
  html({ sede, query }) {
    const s = getSede(sede);
    const m = modDe(query);
    const r = rangos(filtrarGrupos(s.id, { modalidad: m.id }));
    const e = Number(query.e);
    const rg = rangoDe(e, r) ?? [e, e];
    const k = Math.max(0, r.findIndex((x) => x === rangoDe(e, r)));
    const grupos = filtrarGrupos(s.id, { modalidad: m.id, edad: e });
    const conClase = new Set(grupos.flatMap((g) => g.dias));
    const f = semana();
    const n = grupos.length;
    return `
      <div class="pagina pagina-elegida">
        ${guia('edad')}
        ${encabezado({ kicker: kicker(s, m), titulo: T.okTitulo, texto: T.okTexto })}

        <article class="elegida-card edad-ok" style="--c:${colorEdad(r, k)}; --tam:${tamKiki(r, k)}" aria-labelledby="t-sigue">
          <div class="eo-col" aria-hidden="true">
            <span class="eo-num">${numRango(rg)}</span><span class="eo-anos">años</span>
            <span class="eo-clip">${kikiHTML(k, 'ec-kiki eo-kiki')}</span>
            <span class="elegida-check">${icono('check')}</span>
          </div>
          <p class="eo-txt">${T.okGrupos.replace('{n}', `<b>${n} ${n === 1 ? 'grupo' : 'grupos'}</b>`).replace('{modalidad}', esc(m.horarios)).replace('{edad}', esc(textoRango(rg))).replace('{sede}', esc(s.nombre))}</p>
          <div class="cal-mini eo-semana">
            <span class="cal-mini-top" aria-hidden="true"><i></i><i></i></span>
            <ul class="dias dias-cal" aria-label="${esc(T.okDias)}">
              ${Object.entries(DIAS).map(([id, [ini, , nombre]]) =>
                `<li class="${conClase.has(id) ? 'si' : ''} ${id === HOY ? 'hoy-dia' : ''}" title="${nombre}"><small aria-hidden="true">${ini}</small><b aria-hidden="true">${f[id].getDate()}</b><span class="sr">${conClase.has(id) ? nombre : ''}</span></li>`).join('')}
            </ul>
          </div>

          <div class="elegida-sigue">
            <p class="kicker">${esc(CONTENIDO.elegida.sigueKicker)}</p>
            <h2 id="t-sigue">${esc(T.okSigue)}</h2>
            <a class="btn btn-grande elegida-ir" href="#sede/${s.id}/dia?${conMod(m)}">${icono('calendario')} ${esc(T.okBoton)} ${icono('derecha')}</a>
            <a class="elegida-cambiar" href="#sede/${s.id}/edad?${conMod(m)}">${esc(T.okCambiar)}</a>
          </div>
          <p class="elegida-guardada">${icono('check')} ${esc(T.okGuardada)}</p>
        </article>
      </div>`;
  },
  montar(root) {
    const t = setTimeout(() => {
      const kiki = root.querySelector('.eo-kiki');
      if (kiki && !reducirMovimiento()) kiki.classList.add('brinca');
    }, 500);
    return () => clearTimeout(t);
  },
};

/** La hora de un grupo ese día (si tiene horarios distintos por día, la de ese día). */
const horaDelDia = (g, dia) => g.tramos?.find((t) => t.dias.includes(dia))?.hora ?? g.hora;

// ── Día: el calendario de la semana, como agenda (cómodo en el cel) ──
export const vistaDia = {
  id: 'dia',
  nivel: 4,
  titulo: ({ sede }) => `Día · Sede ${getSede(sede).nombre}`,
  padre: ({ sede, query }) => [`#sede/${sede}/edad?${conMod(modDe(query))}`, 'Edad'],
  html({ sede, query }) {
    const s = getSede(sede);
    const m = modDe(query);
    const e = edadElegida();
    const r = rangos(filtrarGrupos(s.id, { modalidad: m.id }));
    const rg = e == null ? null : rangoDe(e, r);
    const grupos = filtrarGrupos(s.id, { modalidad: m.id, edad: e });
    const f = semana();
    const sel = diaElegido();
    return `
      <div class="pagina pagina-dia">
        ${guia('dia')}
        ${encabezado({ kicker: `${kicker(s, m)} · ${rg ? textoRango(rg) : T.todasEdades}`, titulo: T.diaTitulo, texto: T.diaTexto })}
        <div class="agenda">
          <div class="cal-top">
            <span class="cal-aro" aria-hidden="true"></span><span class="cal-aro" aria-hidden="true"></span>
            <b>${MESES[f.lun.getMonth()]}</b><small>${esc(T.estaSemana)}</small>
          </div>
          <ul class="ag-lista">
            ${Object.entries(DIAS).map(([id, [, abr, nombre]], k) => {
              const gs = grupos.filter((g) => g.dias.includes(id));
              const horas = [...new Set(gs.map((g) => horaDelDia(g, id)))];
              return `
            <li style="--k:${k}">
              <button class="ag-dia ${id === HOY ? 'es-hoy' : ''}" type="button" data-dia="${id}" aria-pressed="${sel === id}" ${gs.length ? '' : 'disabled'}>
                <span class="ag-hoja" aria-hidden="true"><small>${abr}</small><b>${f[id].getDate()}</b></span>
                <span class="ag-info">
                  <b>${nombre}${id === HOY ? ` <em>${esc(T.hoy)}</em>` : ''}</b>
                  <small>${gs.length ? horas.map(esc).join(' · ') : esc(T.sinClases)}</small>
                </span>
                ${gs.length ? `<span class="ag-n" aria-label="${gs.length} ${gs.length === 1 ? 'grupo' : 'grupos'}">${gs.length}</span>${icono('derecha')}` : ''}
              </button>
            </li>`;
            }).join('')}
          </ul>
          <button class="ag-cualquiera" type="button" data-dia="" aria-pressed="${sel == null}">${icono('calendario')} ${esc(T.cualquiera)}</button>
        </div>
      </div>`;
  },
  montar(root, { sede, query }) {
    const m = modDe(query);
    let t = 0;
    const alTocar = (e) => {
      const b = e.target.closest('[data-dia]');
      if (!b || b.disabled) return;
      guardarDia(b.dataset.dia || null);
      root.querySelectorAll('[data-dia]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      clearTimeout(t);
      const solo = modalidadElegida() === m.id ? '&solo=1' : '';
      t = setTimeout(() => { location.hash = `#sede/${sede}/horarios?${conMod(m)}${solo}`; }, espera(380));
    };
    root.addEventListener('click', alTocar);
    return () => { clearTimeout(t); root.removeEventListener('click', alTocar); };
  },
};
