import { CONTENIDO } from '../data/contenido.js';
import { edadElegida, guardarEdad, guardarTipo, modalidadElegida, tipoAtleta } from '../services/eleccion.js';
import { edadTexto, filtrarGrupos, getModalidad, getSede } from '../services/grupos.js';
import { colorEdad, columnasEdad, kikiHTML, numRango, rangoDe, rangos, tamKiki, textoRango } from '../ui/edades.js';
import { reducirMovimiento } from '../ui/movimiento.js';
import { esc, whatsapp } from '../utils/format.js';
import { encabezado, guia, imagen } from './components.js';
import { icono } from './icons.js';

/*
 * El recorrido después de escoger la sede, una cosa por pantalla y con botones (como la matrícula):
 *   #sede/:id/nivel          → Competitiva: ¿es nueva o ya entrena con Meraki?
 *                               (ya entrena → los horarios de todos los niveles, para escoger el suyo)
 *   #sede/:id/edad          → las columnas de edades, grandotas
 *   #sede/:id/edad?e=5      → "¡Perfecto!": confirma la edad y lleva a «Ver horarios»
 *   y de ahí a #sede/:id/horarios, que muestra solo las fichas de los grupos que le tocan.
 * La modalidad viene en ?modalidad= o es la que escogió.
 */
const T = CONTENIDO.edadDia;
const N = CONTENIDO.formulario.nivel;

const modDe = (query = {}) => getModalidad(query.modalidad) ?? getModalidad(modalidadElegida()) ?? getModalidad('recreativa');
const conMod = (m) => `modalidad=${m.id}`;
const kicker = (s, m) => `Sede ${s.nombre} · ${m.horarios}`;
const espera = (ms) => (reducirMovimiento() ? 0 : ms);
const comp = (m) => m.id === 'competitiva';
/** Los grupos donde se puede escoger por edad: en Competitiva, solo los de las nuevas (Pre Nivel y Nivel 1). */
const gruposEdad = (s, m, edad) => filtrarGrupos(s.id, { modalidad: m.id, edad, soloIngreso: comp(m) });

/** Los horarios que siguen: en Competitiva llevan si es nueva o ya entrena (para no volver a preguntarlo). */
export const enlaceHorarios = (sede, m, tipo = null) =>
  `#sede/${sede}/horarios?${conMod(m)}&solo=1${comp(m) && tipo ? `&tipo=${tipo}` : ''}`;

/** Un brinquito de Kiki en la columna tocada. */
function brinca(col) {
  const kiki = col.querySelector('.ec-kiki');
  if (!kiki || reducirMovimiento()) return;
  kiki.classList.remove('brinca');
  void kiki.offsetWidth;
  kiki.classList.add('brinca');
}

// ── Competitiva: ¿nueva o ya entrena? ──
const entradas = (s) =>
  filtrarGrupos(s.id, { modalidad: 'competitiva', soloIngreso: true }).map((g) => `${g.nombre} (${edadTexto(g)})`).join(' o ');

export const vistaNivel = {
  id: 'nivel',
  nivel: 2.8,
  titulo: ({ sede }) => `Nivel · Sede ${getSede(sede).nombre}`,
  padre: ({ sede }) => [`#sedes?horarios=competitiva`, 'Sedes'],
  html({ sede }) {
    const s = getSede(sede);
    const m = getModalidad('competitiva');
    const t = (x) => x.replaceAll('{entradas}', entradas(s));
    const sel = tipoAtleta();
    const opcion = (tipo, [titulo, texto], dibujo, tono) => `
        <button class="opt opt-grande opt-nivel tono-${tono}" type="button" data-nivel-tipo="${tipo}" aria-pressed="${sel === tipo}">
          <span class="opt-img">${imagen(dibujo)}</span>
          <b>${esc(titulo)}</b>
          <small>${esc(t(texto))}</small>
          <span class="opt-check">${icono('check')}</span>
        </button>`;
    const pregunta = whatsapp(CONTENIDO.contacto.whatsapp, N.preguntarMsj.replace('{sede}', s.nombre));
    return `
      <div class="pagina pagina-nivel">
        ${guia('nivel')}
        ${encabezado({ kicker: kicker(s, m), titulo: N.titulo, texto: N.texto })}
        <div class="opts">
          ${opcion('nueva', N.nueva, 'aro', 'turquesa')}
          ${opcion('nivel', N.yaEntrena, 'cinta', 'morado')}
        </div>
        <p class="note">${esc(N.noSabe)} <a href="${pregunta}" target="_blank" rel="noopener">${esc(N.preguntar)}</a></p>
      </div>`;
  },
  montar(root, { sede }) {
    const m = getModalidad('competitiva');
    let t = 0;
    const alTocar = (e) => {
      const b = e.target.closest('[data-nivel-tipo]');
      if (!b) return;
      const tipo = b.dataset.nivelTipo;
      guardarTipo(tipo);
      root.querySelectorAll('[data-nivel-tipo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      clearTimeout(t);
      // nueva → escoge la edad; ya entrena → los niveles (su edad no importa: va donde la ubicó la entrenadora)
      if (tipo === 'nivel') guardarEdad(null);
      const ir = tipo === 'nueva' ? `#sede/${sede}/edad?${conMod(m)}` : enlaceHorarios(sede, m, 'nivel');
      t = setTimeout(() => { location.hash = ir; }, espera(450));
    };
    root.addEventListener('click', alTocar);
    return () => { clearTimeout(t); root.removeEventListener('click', alTocar); };
  },
};

// ── Edad: las columnas ──
export const vistaEdad = {
  id: 'edad',
  nivel: 3,
  titulo: ({ sede }) => `Edad · Sede ${getSede(sede).nombre}`,
  padre: ({ sede, query }) => (comp(modDe(query)) ? [`#sede/${sede}/nivel?modalidad=competitiva`, 'Nivel'] : [`#sede/${sede}`, `Sede ${getSede(sede).nombre}`]),
  entrar({ query }) {
    if (comp(modDe(query))) guardarTipo('nueva'); // a esta pantalla solo llegan las nuevas
  },
  html({ sede, query }) {
    const s = getSede(sede);
    const m = modDe(query);
    const r = rangos(gruposEdad(s, m));
    const e = edadElegida();
    const sel = e == null ? null : rangoDe(e, r)?.[0] ?? null;
    return `
      <div class="pagina pagina-edad">
        ${guia('edad')}
        ${encabezado({ kicker: kicker(s, m), titulo: T.edadTitulo, texto: T.edadTexto })}
        <div class="edades edades-grande" role="group" aria-label="${esc(T.edadTitulo)}">
          ${columnasEdad(r, sel)}
        </div>
        <a class="edad-saltar" href="${enlaceHorarios(s.id, m, 'nueva')}" data-todas>${esc(T.todas)} ${icono('derecha')}</a>
      </div>`;
  },
  montar(root, { sede, query }) {
    const m = modDe(query);
    let t = 0;
    const alTocar = (e) => {
      if (e.target.closest('[data-todas]')) { guardarEdad(null); return; }
      const col = e.target.closest('.edad-col');
      if (!col) return;
      guardarEdad(col.dataset.edad);
      root.querySelectorAll('.edad-col').forEach((b) => b.setAttribute('aria-pressed', String(b === col)));
      brinca(col);
      clearTimeout(t);
      t = setTimeout(() => { location.hash = `#sede/${sede}/edad?${conMod(m)}&e=${col.dataset.edad}`; }, espera(650));
    };
    root.addEventListener('click', alTocar);
    return () => { clearTimeout(t); root.removeEventListener('click', alTocar); };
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
    const r = rangos(gruposEdad(s, m));
    const e = Number(query.e);
    const rg = rangoDe(e, r) ?? [e, e];
    const k = Math.max(0, r.findIndex((x) => x === rangoDe(e, r)));
    const n = gruposEdad(s, m, e).length;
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

          <div class="elegida-sigue">
            <p class="kicker">${esc(CONTENIDO.elegida.sigueKicker)}</p>
            <h2 id="t-sigue">${esc(T.okSigue)}</h2>
            <a class="btn btn-grande elegida-ir" href="${enlaceHorarios(s.id, m, 'nueva')}">${icono('calendario')} ${esc(T.okBoton)} ${icono('derecha')}</a>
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
