import { state } from '../../state/store.js';
import { esc } from '../../utils/format.js';
import { acciones } from '../components.js';

/** IDs de los campos del formulario de datos. */
export const CAMPOS = ['nombre', 'cedula', 'salud', 'enc', 'tel', 'correo', 'emerg'];

const campo = (id, etiqueta, tipo = 'text', extra = '') => `
  <div>
    <label for="${id}">${etiqueta}</label>
    <input id="${id}" type="${tipo}" value="${esc(state.datos[id] || '')}" ${extra}>
  </div>`;

export function pasoDatos() {
  const d = state.datos;
  return `
    <h2 tabindex="-1">Datos</h2>
    <p class="lead">Los campos con * son obligatorios.</p>
    <fieldset>
      <legend>Alumno o alumna</legend>
      <div class="row">${campo('nombre', 'Nombre completo *')}${campo('cedula', 'Cédula o identificación')}</div>
      <label for="salud">Alergias, lesiones o condiciones de salud</label>
      <textarea id="salud" rows="2">${esc(d.salud || '')}</textarea>
    </fieldset>
    <fieldset>
      <legend>Encargado o encargada</legend>
      <div class="row">${campo('enc', 'Nombre completo *')}${campo('tel', 'Teléfono (WhatsApp) *', 'tel', 'inputmode="tel"')}</div>
      <div class="row">${campo('correo', 'Correo electrónico', 'email')}${campo('emerg', 'Contacto de emergencia *', 'tel')}</div>
    </fieldset>
    <label class="chk">
      <input type="checkbox" id="acepto" ${d.acepto ? 'checked' : ''}>
      Acepto el reglamento de la academia y autorizo la participación en las clases. *
    </label>
    ${acciones('datos')}`;
}

/** Lee los valores del formulario y los guarda en el estado. */
export function leerDatos() {
  for (const id of CAMPOS) state.datos[id] = document.getElementById(id).value.trim();
  state.datos.acepto = document.getElementById('acepto').checked;
}

/** Devuelve un mensaje de error, o null si los datos son válidos. */
export function validarDatos(d) {
  if (!d.nombre || !d.enc || !d.tel || !d.emerg) return 'Complete los campos obligatorios (*).';
  if (!/^[\d\s+-]{8,}$/.test(d.tel)) return 'Revise el teléfono: debe tener al menos 8 dígitos.';
  if (!d.acepto) return 'Debe aceptar el reglamento para continuar.';
  return null;
}
