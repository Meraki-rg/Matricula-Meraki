import { CONTENIDO } from '../../data/contenido.js';
import { state } from '../../state/store.js';
import { esc } from '../../utils/format.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

/*
 * Los datos de la matrícula, en tres pasos cortos (en el cel no se hace eterno):
 *   Atleta      → sus datos personales y de salud
 *   Familia     → mamá, papá o encargado, y a quién agregar al chat de WhatsApp
 *   Reglamento  → los compromisos del reglamento, fotos y (en Competitiva) la modalidad grupal
 * Son las mismas preguntas del formulario de Google de la academia, para que la hoja de cálculo
 * tenga todo lo que piden. Cada campo lleva name="…" y se guarda en state.datos con ese nombre.
 */
const F = CONTENIDO.formulario;

const valor = (id) => state.datos[id] ?? '';

/** Un campo de texto. */
const campo = (id, etiqueta, { tipo = 'text', extra = '', ayuda = '', req = false } = {}) => `
  <div>
    <label for="f-${id}">${esc(etiqueta)}${req ? ' *' : ''}</label>
    ${ayuda ? `<small class="ayuda" id="a-${id}">${esc(ayuda)}</small>` : ''}
    <input id="f-${id}" name="${id}" type="${tipo}" value="${esc(valor(id))}" ${ayuda ? `aria-describedby="a-${id}"` : ''} ${req ? 'aria-required="true"' : ''} ${extra}>
  </div>`;

/** Un texto largo. */
const area = (id, etiqueta, { ayuda = '', req = false } = {}) => `
  <label for="f-${id}">${esc(etiqueta)}${req ? ' *' : ''}</label>
  ${ayuda ? `<small class="ayuda" id="a-${id}">${esc(ayuda)}</small>` : ''}
  <textarea id="f-${id}" name="${id}" rows="2" ${ayuda ? `aria-describedby="a-${id}"` : ''} ${req ? 'aria-required="true"' : ''}>${esc(valor(id))}</textarea>`;

/** Opciones como pastillas (una sola: radio; varias: checkbox). */
const pastillas = (id, etiqueta, opciones, { multiple = false, req = false } = {}) => {
  const marcadas = [].concat(valor(id) || []);
  return `
  <fieldset class="pastillas">
    <legend class="mini">${esc(etiqueta)}${req ? ' *' : ''}</legend>
    <div class="pastillas-ops">
      ${opciones.map((o) => `
      <label class="pastilla"><input type="${multiple ? 'checkbox' : 'radio'}" name="${id}" value="${esc(o)}" ${marcadas.includes(o) ? 'checked' : ''}><span>${esc(o)}</span></label>`).join('')}
    </div>
  </fieldset>`;
};

const tel = { tipo: 'tel', extra: 'inputmode="tel" autocomplete="tel"' };
const cedula = { extra: 'inputmode="numeric"' };

export function pasoAtleta() {
  if (state.datos.nacionalidad == null) state.datos.nacionalidad = 'Costarricense';
  return `
    <h2 tabindex="-1">${esc(F.atleta.titulo)}</h2>
    <p class="lead">${esc(F.atleta.texto)}</p>
    <div class="row">
      ${campo('nombre', 'Nombre completo', { req: true, extra: 'autocomplete="off"' })}
      ${campo('cedula', 'Número de cédula', { req: true, ayuda: 'Sin guiones', ...cedula })}
    </div>
    <div class="row">
      ${campo('nacionalidad', 'Nacionalidad', { req: true })}
      ${campo('escuela', 'Centro educativo al que asiste', { req: true })}
    </div>
    ${campo('direccion', 'Dirección', { req: true, ayuda: 'Distrito, cantón y provincia' })}
    ${pastillas('lateralidad', 'Lateralidad (la mano que más usa)', ['Derecha', 'Izquierda', 'Ambas'], { req: true })}
    <label for="f-sangre">Tipo de sangre</label>
    <select id="f-sangre" name="sangre">
      ${['', 'A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((t) => `<option value="${t}" ${valor('sangre') === t ? 'selected' : ''}>${t || 'No sé'}</option>`).join('')}
    </select>
    ${area('salud', '¿Padece de alguna enfermedad o condición?', { req: true, ayuda: 'Si es así, cuál, si toma medicamento o si hay que tener alguna precaución en el entrenamiento. Si no, escriba «No».' })}
    ${area('lesiones', '¿Ha tenido lesiones o quebraduras?', { req: true, ayuda: 'Cuáles. Si no, escriba «No».' })}
    ${acciones('datos')}`;
}

export function pasoFamilia() {
  const d = state.datos;
  if (!d.whatsapp) d.whatsapp = [];
  return `
    <h2 tabindex="-1">${esc(F.familia.titulo)}</h2>
    <p class="lead">${esc(F.familia.texto)}</p>
    <fieldset>
      <legend>Madre</legend>
      <div class="row">${campo('madre', 'Nombre')}${campo('madreCedula', 'Cédula', cedula)}${campo('madreTel', 'Teléfono', tel)}</div>
    </fieldset>
    <fieldset>
      <legend>Padre</legend>
      <div class="row">${campo('padre', 'Nombre')}${campo('padreCedula', 'Cédula', cedula)}${campo('padreTel', 'Teléfono', tel)}</div>
    </fieldset>
    <fieldset>
      <legend>Encargado o encargada <small>(solo si es otra persona)</small></legend>
      <div class="row">${campo('encargado', 'Nombre')}${campo('parentesco', 'Parentesco')}${campo('encargadoTel', 'Teléfono', tel)}</div>
    </fieldset>
    ${campo('correo', 'Correo electrónico', { tipo: 'email', extra: 'autocomplete="email"' })}
    ${pastillas('llena', '¿Quién está llenando la matrícula?', ['Madre', 'Padre', 'Encargado'], { req: true })}
    ${pastillas('whatsapp', '¿Qué números agregamos al chat de WhatsApp de la academia?', ['Madre', 'Padre', 'Encargado'], { multiple: true, req: true })}
    ${acciones('datos')}`;
}

export function pasoReglamento() {
  const R = F.reglamento;
  const competitiva = state.modalidad === 'competitiva';
  const marcados = [].concat(valor('compromisos') || []);
  return `
    <h2 tabindex="-1">${esc(R.titulo)}</h2>
    <p class="lead">${esc(R.texto)}</p>
    <a class="btn ghost btn-chico" href="${esc(R.enlace)}" target="_blank" rel="noopener">${icono('derecha')} ${esc(R.leer)}</a>
    <fieldset class="compromisos">
      <legend class="mini">${esc(R.pregunta)} *</legend>
      <button class="link marcar-todos" type="button" data-a="todos">${esc(R.todos)}</button>
      ${R.compromisos.map((c, k) => `
      <label class="chk"><input type="checkbox" name="compromisos" value="${k}" ${marcados.includes(String(k)) ? 'checked' : ''}> ${esc(c)}</label>`).join('')}
    </fieldset>
    ${competitiva ? pastillas('grupal', R.grupal, ['Sí, queremos participar', 'No, por ahora no'], { req: true }) : ''}
    <section class="fotos-permiso">
      <p><b>${esc(R.fotosTitulo)}</b></p>
      <p class="note">${esc(R.fotosTexto)}</p>
      ${pastillas('fotos', 'Autorización', ['Sí doy consentimiento', 'No doy consentimiento'], { req: true })}
    </section>
    <!-- trampa para robots: las personas no la ven -->
    <div class="trampa" aria-hidden="true"><label>No llenar <input name="_trampa" tabindex="-1" autocomplete="off"></label></div>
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
    else state.datos[n] = els[0].value.trim();
  }
}

const telValido = (t) => !t || t.replace(/\D/g, '').length >= 8;

/** Revisa el paso (atleta, familia o reglamento). Devuelve un mensaje de error, o null si está bien. */
export function validarDatos(paso, d) {
  const falta = (...ids) => ids.some((id) => !String(d[id] ?? '').trim());
  if (paso === 'atleta') {
    if (falta('nombre', 'cedula', 'nacionalidad', 'escuela', 'direccion', 'lateralidad', 'salud', 'lesiones')) return 'Complete los campos obligatorios (*).';
  }
  if (paso === 'familia') {
    const personas = [['madre', 'madreTel', 'Madre'], ['padre', 'padreTel', 'Padre'], ['encargado', 'encargadoTel', 'Encargado']];
    if (!personas.some(([n, t]) => d[n] && d[t])) return 'Escriba el nombre y el teléfono de al menos una persona (madre, padre o encargado).';
    if (personas.some(([, t]) => !telValido(d[t]))) return 'Revise los teléfonos: deben tener al menos 8 dígitos.';
    if (d.encargado && !d.parentesco) return 'Escriba el parentesco del encargado con la atleta.';
    if (!d.llena) return 'Indique quién está llenando la matrícula.';
    const [nom] = personas.find(([, , et]) => et === d.llena);
    if (!d[nom]) return `Escriba el nombre de quien llena la matrícula (${d.llena.toLowerCase()}).`;
    if (!d.whatsapp?.length) return 'Escoja al menos un número para el chat de WhatsApp.';
    const sinTel = d.whatsapp.find((et) => { const p = personas.find(([, , x]) => x === et); return !d[p[1]]; });
    if (sinTel) return `Falta el teléfono de: ${sinTel.toLowerCase()}.`;
    if (d.correo && !/^\S+@\S+\.\S+$/.test(d.correo)) return 'Revise el correo electrónico.';
  }
  if (paso === 'reglamento') {
    if ((d.compromisos?.length ?? 0) < F.reglamento.compromisos.length) return 'Marque todos los compromisos del reglamento para continuar.';
    if (state.modalidad === 'competitiva' && !d.grupal) return 'Indique si le interesa la modalidad grupal.';
    if (!d.fotos) return 'Indique si autoriza las fotos y videos.';
  }
  return null;
}

/** Quien llena la matrícula y su teléfono (para el resumen, el mensaje de WhatsApp y los cupos). */
export function contacto(d) {
  const p = { Madre: ['madre', 'madreTel'], Padre: ['padre', 'padreTel'], Encargado: ['encargado', 'encargadoTel'] }[d.llena];
  const [n, t] = p ?? ['madre', 'madreTel'];
  return { enc: d[n] || d.madre || d.padre || d.encargado || '', tel: d[t] || d.madreTel || d.padreTel || d.encargadoTel || '' };
}
