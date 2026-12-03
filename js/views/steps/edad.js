import { state } from '../../state/store.js';
import { edadDe, hoy } from '../../utils/dates.js';
import { acciones } from '../components.js';

export const textoEdad = (edad) => (edad != null ? `Edad: <b>${edad} años</b>` : '');

export function pasoEdad() {
  const edad = edadDe(state.nac);
  return `
    <h2>¿Qué edad tiene?</h2>
    <p class="lead">Con la fecha de nacimiento le mostramos solo los grupos de su edad.</p>
    <label for="nac">Fecha de nacimiento del niño o niña</label>
    <input type="date" id="nac" value="${state.nac}" max="${hoy()}">
    <p class="lead mt-12" id="edadTxt">${textoEdad(edad)}</p>
    ${acciones('next', edad != null)}`;
}
