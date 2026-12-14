import { MAX_FAMILIA } from '../../config/constants.js';
import { CONTENIDO } from '../../data/contenido.js';
import { GRUPALES } from '../../data/grupos.js';
import { getGrupo, nombresDeDias } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { edadDe } from '../../utils/dates.js';
import { crc, esc } from '../../utils/format.js';
import { textoRango } from '../../ui/edades.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

/*
 * Las preguntas de la matrícula (las del formulario de Google de la academia), una cosa por pantalla:
 *   Correo → Reglamento → Sus datos → (Grupal, solo Competitiva) → Su grupo → Atleta → Familia → Fotos → Pago
 * La sede, la modalidad, el grupo y la edad aproximada ya vienen de antes. Cada campo lleva name="…"
 * y se guarda en state.datos con ese nombre.
 */
const F = CONTENIDO.formulario;

const valor = (id) => state.datos[id] ?? '';

/** Un campo de texto. */
const campo = (id, etiqueta, { tipo = 'text', extra = '', ayuda = '', req = true } = {}) => `
  <div>
    <label for="f-${id}">${esc(etiqueta)}${req ? ' *' : ''}</label>
    ${ayuda ? `<small class="ayuda" id="a-${id}">${esc(ayuda)}</small>` : ''}
    <input id="f-${id}" name="${id}" type="${tipo}" value="${esc(valor(id))}" ${ayuda ? `aria-describedby="a-${id}"` : ''} ${req ? 'aria-required="true"' : ''} ${extra}>
  </div>`;

/** Opciones como pastillas (una sola: radio). opciones: [[valor, html]]. */
const pastillas = (id, etiqueta, opciones, { clase = '' } = {}) => `
  <fieldset class="pastillas ${opciones.length === 2 ? 'pastillas-par' : ''} ${clase}">
    <legend class="mini">${etiqueta} *</legend>
    <div class="pastillas-ops">
      ${opciones.map(([v, t]) => `
      <label class="pastilla"><input type="radio" name="${id}" value="${esc(v)}" ${valor(id) === v ? 'checked' : ''}><span>${t}</span></label>`).join('')}
    </div>
  </fieldset>`;

/** Una pregunta de Sí / No que, con Sí, pide el detalle. */
const siNo = (id, pregunta, detalle) => `
  <div class="sino">
    <label for="f-${id}">${esc(pregunta)} *</label>
    <select id="f-${id}" name="${id}" data-sino="${id}" aria-required="true">
      ${[['', 'Escoja…'], ['No', 'No'], ['Sí', 'Sí']].map(([v, t]) => `<option value="${v}" ${valor(id) === v ? 'selected' : ''} ${v ? '' : 'disabled'}>${t}</option>`).join('')}
    </select>
    <div class="sino-detalle" data-detalle="${id}" ${valor(id) === 'Sí' ? '' : 'hidden'}>
      <label for="f-${id}Detalle">${esc(detalle)} *</label>
      <textarea id="f-${id}Detalle" name="${id}Detalle" rows="2">${esc(valor(`${id}Detalle`))}</textarea>
    </div>
  </div>`;

const tel = { tipo: 'tel', extra: 'inputmode="tel" autocomplete="tel"' };

/*
 * La cédula de Costa Rica (0-0000-0000) en cuadritos: uno, cuatro y cuatro, que se van llenando solos
 * (en el cel sale el teclado de números). Lo escrito queda en un campo escondido con los guiones.
 */
export const formatoCedula = (t) => {
  const d = String(t ?? '').replace(/\D/g, '').slice(0, 9);
  return d.length === 9 ? `${d[0]}-${d.slice(1, 5)}-${d.slice(5)}` : d;
};

const cedulaCajas = (id, etiqueta) => {
  const d = String(valor(id)).replace(/\D/g, '').slice(0, 9).padEnd(9, ' ');
  const caja = (k) => `<input class="ced-d" id="f-${id}-${k}" type="text" inputmode="numeric" pattern="[0-9]*" maxlength="1" autocomplete="off" placeholder="·"
        value="${d[k].trim()}" aria-label="Dígito ${k + 1} de 9" data-ced="${id}" data-k="${k}">`;
  const tramo = (a, b) => `<span class="ced-tramo">${Array.from({ length: b - a }, (_, i) => caja(a + i)).join('')}</span>`;
  return `
  <div class="campo-cedula">
    <label id="l-${id}" for="f-${id}-0">${esc(etiqueta)} *</label>
    <small class="ayuda">Cédula de Costa Rica: 0-0000-0000</small>
    <div class="cedula" role="group" aria-labelledby="l-${id}">
      ${tramo(0, 1)}<span class="ced-guion" aria-hidden="true">-</span>${tramo(1, 5)}<span class="ced-guion" aria-hidden="true">-</span>${tramo(5, 9)}
    </div>
    <input type="hidden" name="${id}" value="${esc(formatoCedula(valor(id)))}">
  </div>`;
};

/*
 * La fecha de nacimiento: tres cuadritos (día, mes y año). Al tocar uno se abre debajo un carrusel con
 * sus opciones (1 al 31, los meses, los años); al escoger, pasa solo al siguiente.
 */
export const MESES_CORTOS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Set', 'Oct', 'Nov', 'Dic'];
const MESES_LARGOS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'setiembre', 'octubre', 'noviembre', 'diciembre'];
let ruedaAbierta = null; // 'd' | 'm' | 'a' | null

/** Las partes de la fecha que lleva escogidas: { d, m, a } (números o null). */
export function partesFecha() {
  const d = state.datos;
  if (d.nac && d.nacD == null) [d.nacA, d.nacM, d.nacD] = d.nac.split('-').map(Number);
  return { d: d.nacD ?? null, m: d.nacM ?? null, a: d.nacA ?? null };
}

/** 'YYYY-MM-DD' si las tres partes forman una fecha que existe; si no, ''. */
export function fechaDePartes({ d, m, a }) {
  if (!d || !m || !a) return '';
  if (d > new Date(a, m, 0).getDate()) return '';
  return `${a}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

/** Abre (o cierra) el carrusel de una parte. */
export const abrirRueda = (parte) => { ruedaAbierta = ruedaAbierta === parte ? null : parte; };
/** Escoge una parte y abre la siguiente que falte. */
export function escogerParte(parte, v) {
  const k = { d: 'nacD', m: 'nacM', a: 'nacA' }[parte];
  state.datos[k] = Number(v);
  const p = partesFecha();
  ruedaAbierta = ['d', 'm', 'a'].find((x) => x !== parte && p[x] == null) ?? null;
  state.datos.nac = fechaDePartes(p);
}

/** El año que se ve primero en el carrusel: el de una niña de la edad del grupo. */
function anioSugerido() {
  const g = getGrupo(state.grupo);
  const hoyA = new Date().getFullYear();
  if (!g || g.min == null) return hoyA - 8;
  return hoyA - Math.round((g.min + Math.min(g.max, g.min + 4)) / 2) - 1;
}

export function fechaHTML() {
  const p = partesFecha();
  const hoyA = new Date().getFullYear();
  const malDia = p.d && p.m && p.a && !fechaDePartes(p);
  const caja = (parte, etq, txt) => `
      <button type="button" class="fecha-caja ${ruedaAbierta === parte ? 'abierta' : ''} ${txt ? 'llena' : ''}" data-a="fechaAbrir" data-parte="${parte}"
        aria-expanded="${ruedaAbierta === parte}" aria-controls="rueda-nac" aria-label="${etq}: ${txt || 'sin escoger'}">
        <small>${etq}</small><b>${txt || '—'}</b>
      </button>`;
  let ops = [];
  if (ruedaAbierta === 'd') ops = Array.from({ length: 31 }, (_, i) => [i + 1, String(i + 1), `${i + 1}`]);
  if (ruedaAbierta === 'm') ops = MESES_CORTOS.map((t, i) => [i + 1, t, MESES_LARGOS[i]]);
  if (ruedaAbierta === 'a') ops = Array.from({ length: 89 }, (_, i) => hoyA - 90 + i + 1).map((y) => [y, String(y), String(y)]);
  const sel = ruedaAbierta ? p[ruedaAbierta] ?? (ruedaAbierta === 'a' ? anioSugerido() : null) : null;
  return `
    <div class="fecha" role="group" aria-labelledby="l-nac">
      ${caja('d', 'Día', p.d ? String(p.d) : '')}
      ${caja('m', 'Mes', p.m ? MESES_CORTOS[p.m - 1] : '')}
      ${caja('a', 'Año', p.a ? String(p.a) : '')}
    </div>
    ${ruedaAbierta ? `
    <div class="rueda rueda-${ruedaAbierta}" id="rueda-nac">
      <button type="button" class="rueda-flecha" data-a="ruedaMover" data-dir="-1" aria-label="Anteriores">${icono('izquierda')}</button>
      <div class="rueda-ops" role="listbox" aria-label="${{ d: 'Día', m: 'Mes', a: 'Año' }[ruedaAbierta]}">
        ${ops.map(([v, t, largo]) => `<button type="button" class="rueda-op" role="option" data-a="fechaElegir" data-parte="${ruedaAbierta}" data-v="${v}"
          aria-selected="${p[ruedaAbierta] === v}" aria-label="${largo}" ${sel === v ? 'data-centro' : ''}>${t}</button>`).join('')}
      </div>
      <button type="button" class="rueda-flecha" data-a="ruedaMover" data-dir="1" aria-label="Siguientes">${icono('derecha')}</button>
    </div>` : ''}
    ${malDia ? `<p class="err-fecha">Esa fecha no existe: ${MESES_LARGOS[p.m - 1]} de ${p.a} no tiene ${p.d} días.</p>` : ''}
    <input type="hidden" id="nac" name="nac" value="${esc(fechaDePartes(p))}">`;
}

// ── Correo ──
export function pasoCorreo() {
  return `
    <h2 tabindex="-1">${esc(F.correo.titulo)}</h2>
    <p class="lead">${esc(F.correo.texto)}</p>
    ${campo('correo', F.correo.etiqueta, { tipo: 'email', extra: 'autocomplete="email" inputmode="email"' })}
    <!-- trampa para robots: las personas no la ven -->
    <div class="trampa" aria-hidden="true"><label>No llenar <input name="_trampa" tabindex="-1" autocomplete="off"></label></div>
    ${acciones('datos')}`;
}

// ── Reglamento ──

/** Cuántos puntos del reglamento lleva marcados (para el contador y el botón). */
export const cuentaCompromisos = (n) => {
  const total = F.reglamento.compromisos.length;
  return n >= total ? `${icono('check')} ¡Listo! ${total} de ${total}` : `${n} de ${total}`;
};

export function pasoReglamento() {
  const R = F.reglamento;
  const marcados = [].concat(valor('compromisos') || []);
  const todos = marcados.length >= R.compromisos.length;
  return `
    <h2 tabindex="-1">${esc(R.titulo)}</h2>
    <p class="lead lead-fuerte">${esc(R.texto)}</p>
    <a class="link link-reglamento" href="${esc(R.enlace)}" target="_blank" rel="noopener">${icono('libro')} ${esc(R.leer)}</a>
    <fieldset class="compromisos">
      <legend class="mini">${esc(R.pregunta)} *</legend>
      ${R.compromisos.map((c, k) => `
      <label class="compromiso" style="--k:${k}">
        <input type="checkbox" name="compromisos" value="${k}" ${marcados.includes(String(k)) ? 'checked' : ''}>
        <span class="cm-caja" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5 10 17.5 19 7" pathLength="1"/></svg></span>
        <span class="cm-txt">${esc(c)}</span>
      </label>`).join('')}
      <p class="cm-cuenta ${todos ? 'completo' : ''}" data-cuenta aria-live="polite">${cuentaCompromisos(marcados.length)}</p>
    </fieldset>
    ${acciones('datos', todos)}`;
}

// ── Sus datos (quien llena) ──
export function pasoResponsable() {
  return `
    <h2 tabindex="-1">${esc(F.responsable.titulo)}</h2>
    <p class="lead">${esc(F.responsable.texto)}</p>
    ${campo('respNombre', 'Nombre completo', { extra: 'autocomplete="name"' })}
    ${cedulaCajas('respCedula', 'Número de cédula')}
    ${acciones('datos')}`;
}

// ── Modalidad grupal (solo Competitiva) ──
export function pasoGrupal() {
  const G = F.grupal;
  const gr = GRUPALES[state.sede];
  const plata = crc(gr?.adicional ?? 0);
  const horario = gr?.tramos.length
    ? G.horario.replace('{horario}', gr.tramos.map((t) => `los ${nombresDeDias(t.dias).toLowerCase().replace(/([^s])$/, "$1s")} (${t.hora})`).join(' y/o ')).replace('{adicional}', plata)
    : G.sinHorario.replace('{adicional}', plata);
  return `
    <h2 tabindex="-1">${esc(G.titulo)}</h2>
    <p class="lead">${esc(G.texto)} ${esc(horario)}</p>
    ${pastillas('grupal', esc(G.pregunta), [[G.si, 'Sí, que la tomen en cuenta'], [G.no, 'No, por ahora no']])}
    <p class="note">${esc(G.nota)}</p>
    ${acciones('datos')}`;
}

// ── La atleta ──

/** La edad según la fecha de nacimiento y si calza con el grupo escogido. */
export function revisarEdad(nac) {
  const g = getGrupo(state.grupo);
  const edad = edadDe(nac);
  if (edad == null || Number.isNaN(edad) || edad < 0 || edad > 99 || !g) return { edad: null, ok: false, texto: '' };
  // las que ya entrenan van en el nivel que les dio la entrenadora: ahí la edad no se revisa
  const porNivel = g.min == null || (g.modalidad === 'competitiva' && state.camino === 'nivel');
  const ok = porNivel || (edad >= g.min && edad <= g.max);
  const t = (porNivel ? F.atleta.edadNivel : ok ? F.atleta.edad : F.atleta.noCalza)
    .replace('{edad}', edad).replace('{grupo}', g.nombre).replace('{rango}', g.min == null ? '' : textoRango([g.min, g.max]));
  return { edad, ok, texto: t };
}

/** El aviso de la edad (debajo de la fecha). */
export function avisoEdad(nac) {
  const { edad, ok, texto } = revisarEdad(nac);
  if (edad == null) return '';
  if (ok) return `<p class="edad-calza">${icono('check')} ${esc(texto)}</p>`;
  return `
    <div class="edad-no">
      <p>${esc(texto)}</p>
      <button class="btn ghost btn-chico" type="button" data-a="otraEdad">${icono('izquierda')} ${esc(F.atleta.otraEdad)}</button>
    </div>`;
}

export function pasoAtleta() {
  const A = F.atleta;
  ruedaAbierta = null;
  const nac = fechaDePartes(partesFecha());
  state.datos.nac = nac;
  return `
    <h2 tabindex="-1">${esc(A.titulo)}</h2>
    <p class="lead">${esc(A.texto)}</p>
    ${campo('nombre', 'Nombre completo', { extra: 'autocomplete="off"' })}
    <p class="label-falso" id="l-nac">${esc(A.nac)} *</p>
    <div class="campo-fecha" data-fecha-nac>${fechaHTML()}</div>
    <div id="edadAviso" aria-live="polite">${avisoEdad(nac)}</div>
    ${cedulaCajas('cedula', 'Número de cédula')}
    <div>
      <label for="f-sangre">${esc(A.sangre)} *</label>
      <select id="f-sangre" name="sangre" aria-required="true">
        <option value="" disabled ${valor('sangre') ? '' : 'selected'}>Escoja…</option>
        ${A.sangreOpciones.map((t) => `<option value="${esc(t)}" ${valor('sangre') === t ? 'selected' : ''}>${esc(t)}</option>`).join('')}
      </select>
    </div>
    ${pastillas('mano', esc(A.mano), A.manoOpciones.map((t) => [t, esc(t)]))}
    <div>
      <label for="f-direccion">${esc(A.direccion)} *</label>
      <small class="ayuda" id="a-direccion">${esc(A.direccionAyuda)}</small>
      <textarea id="f-direccion" name="direccion" rows="2" aria-describedby="a-direccion" aria-required="true" autocomplete="street-address">${esc(valor('direccion'))}</textarea>
    </div>
    ${campo('centro', A.centro, { ayuda: A.centroAyuda, extra: 'autocomplete="off"' })}
    ${siNo('salud', A.salud, A.saludDetalle)}
    ${siNo('lesiones', A.lesiones, A.lesionesDetalle)}
    ${acciones('datos', revisarEdad(nac).ok)}`;
}

// ── La familia ──

export const ROLES = ['madre', 'padre', 'encargado'];
/** Los familiares que se ven, en orden (la mamá de primero, por defecto). */
export const familia = () => {
  if (!Array.isArray(state.datos.familia) || !state.datos.familia.length) state.datos.familia = ['madre'];
  return state.datos.familia;
};

function persona(rol, quitar) {
  const L = F.familia;
  return `
    <div class="persona" role="group" aria-labelledby="t-${rol}" data-persona="${rol}">
      <h3 class="persona-titulo" id="t-${rol}">${esc(L.roles[rol])}</h3>
      ${quitar ? `<button class="link persona-quitar" type="button" data-a="quitarFam" data-rol="${rol}" aria-label="${esc(`${L.quitar}: ${L.roles[rol]}`)}">${icono('cerrar')} ${esc(L.quitar)}</button>` : ''}
      <div class="row">
        ${campo(rol, 'Nombre completo')}
        ${campo(`${rol}Tel`, 'Teléfono', tel)}
      </div>
      ${rol === 'encargado' ? campo('parentesco', L.parentesco, { ayuda: L.parentescoAyuda }) : ''}
    </div>`;
}

export function pasoFamilia() {
  const L = F.familia;
  const fam = familia();
  const faltan = ROLES.filter((r) => !fam.includes(r));
  const d = state.datos;
  if (fam.length === 1) d.whatsapp = fam[0];
  const quien = (r) => `${esc(L.roles[r])}${d[r] ? `<small>&nbsp;· ${esc(d[r])}</small>` : ''}`;
  return `
    <h2 tabindex="-1">${esc(L.titulo)}</h2>
    <p class="lead">${esc(L.texto)}</p>
    ${fam.map((r) => persona(r, fam.length > 1)).join('')}
    ${fam.length < MAX_FAMILIA ? `
    <div class="agregar-fam">
      <button class="btn ghost btn-chico" type="button" data-a="agregarFam" aria-expanded="false">+ ${esc(L.agregar)}</button>
      <div class="agregar-ops" hidden>
        ${faltan.map((r) => `<button class="btn ghost btn-chico" type="button" data-a="agregarRol" data-rol="${r}">+ ${esc(L.roles[r])}</button>`).join('')}
      </div>
    </div>` : ''}
    <section class="whats-aviso">
      <p class="whats-titulo">${icono('whatsapp')} <b>${esc(L.whatsTitulo)}</b></p>
      ${fam.length > 1
        ? pastillas('whatsapp', esc(L.whatsTexto), fam.map((r) => [r, quien(r)]), { clase: 'whats-quien' })
        : `<p>${esc(L.whatsUno.replace('{nombre}', d[fam[0]] || L.roles[fam[0]].toLowerCase()))}</p>`}
    </section>
    ${acciones('datos')}`;
}

// ── Fotos ──
export function pasoFotos() {
  const P = F.fotos;
  return `
    <h2 tabindex="-1">${esc(P.titulo)}</h2>
    <p class="lead">${esc(P.texto)}</p>
    ${pastillas('fotos', 'Autorización', [[P.si, esc(P.si)], [P.no, esc(P.no)]])}
    ${acciones('datos')}`;
}

/** Lee los campos del paso que se ve y los guarda en el estado. */
export function leerDatos() {
  const paso = document.querySelector('#app .paso');
  if (!paso) return;
  const nombres = new Set([...paso.querySelectorAll('[name]')].map((el) => el.name));
  for (const n of nombres) {
    const els = [...paso.querySelectorAll(`[name="${n}"]`)];
    if (els[0].type === 'checkbox') state.datos[n] = els.filter((e) => e.checked).map((e) => e.value);
    else if (els[0].type === 'radio') state.datos[n] = els.find((e) => e.checked)?.value ?? '';
    else if (els[0].type !== 'file') state.datos[n] = els[0].value.trim();
  }
  state.nac = state.datos.nac ?? '';
}

const digitos = (t) => String(t ?? '').replace(/\D/g, '').length;

/** Revisa el paso. Devuelve un mensaje de error, o null si está bien. */
export function validarDatos(paso, d) {
  const falta = (...ids) => ids.some((id) => !String(d[id] ?? '').trim());
  switch (paso) {
    case 'correo':
      if (!/^\S+@\S+\.\S+$/.test(d.correo ?? '')) return 'Escriba un correo electrónico válido.';
      break;
    case 'reglamento':
      if ((d.compromisos?.length ?? 0) < F.reglamento.compromisos.length) return 'Marque todos los puntos del reglamento para continuar.';
      break;
    case 'responsable':
      if (falta('respNombre', 'respCedula')) return 'Escriba su nombre y su número de cédula.';
      if (digitos(d.respCedula) !== 9) return 'Complete los 9 números de la cédula.';
      break;
    case 'grupal':
      if (!d.grupal) return 'Escoja una opción.';
      break;
    case 'atleta':
      if (falta('nombre')) return 'Escriba el nombre completo de la atleta.';
      if (!d.nac) return 'Escoja el día, el mes y el año de nacimiento.';
      if (!revisarEdad(d.nac).ok) return 'La edad no calza con el grupo escogido.';
      if (falta('cedula')) return 'Escriba el número de cédula de la atleta.';
      if (digitos(d.cedula) !== 9) return 'Complete los 9 números de la cédula de la atleta.';
      if (!d.sangre) return 'Escoja el tipo de sangre (o «No lo sé»).';
      if (!d.mano) return 'Indique la mano predominante.';
      if (falta('direccion')) return 'Escriba la dirección de la atleta.';
      if (falta('centro')) return 'Escriba el centro educativo (o «No estudia»).';
      if (!d.salud) return 'Indique si padece de alguna enfermedad o condición.';
      if (d.salud === 'Sí' && falta('saludDetalle')) return 'Indique cuál enfermedad o condición.';
      if (!d.lesiones) return 'Indique si ha sufrido lesiones o quebraduras.';
      if (d.lesiones === 'Sí' && falta('lesionesDetalle')) return 'Indique cuáles lesiones o quebraduras.';
      break;
    case 'familia': {
      const fam = familia();
      const L = F.familia.roles;
      for (const r of fam) {
        if (falta(r, `${r}Tel`)) return `Escriba el nombre y el teléfono (${L[r].toLowerCase()}).`;
        if (digitos(d[`${r}Tel`]) < 8) return `Revise el teléfono (${L[r].toLowerCase()}): debe tener al menos 8 dígitos.`;
      }
      if (fam.includes('encargado') && falta('parentesco')) return 'Escriba el parentesco del encargado con la atleta.';
      if (fam.length === 1) d.whatsapp = fam[0];
      if (!fam.includes(d.whatsapp)) return 'Marque quién se agrega al grupo de WhatsApp.';
      break;
    }
    case 'fotos':
      if (!d.fotos) return 'Indique si da su consentimiento.';
      break;
    default:
  }
  return null;
}

/** Quien llena la matrícula y el teléfono del grupo de WhatsApp (para el mensaje y los cupos). */
export function contacto(d) {
  const r = d.whatsapp || familia()[0];
  return { enc: d.respNombre || d[r] || '', tel: d[`${r}Tel`] || '' };
}
