import { state } from '../../state/store.js';
import { edadDe, hoy } from '../../utils/dates.js';
import { acciones } from '../components.js';

export const textoEdad = (edad) =>
  edad != null ? `<span class="edad-num">${edad}</span><span class="edad-txt">años</span>` : '';

export function pasoEdad() {
  const edad = edadDe(state.nac);
  return `
    <h2 tabindex="-1">¿Qué edad tiene?</h2>
    <p class="lead">Con la fecha de nacimiento le mostramos solo los grupos de su edad.</p>
    <label for="nac">Fecha de nacimiento de la niña o el niño</label>
    <input type="date" id="nac" value="${state.nac}" max="${hoy()}">
    <p class="edad" id="edadTxt" aria-live="polite">${textoEdad(edad)}</p>
    ${acciones('next', edad != null)}`;
}
