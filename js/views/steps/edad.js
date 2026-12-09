import { filtrarGrupos } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { columnasEdad, rangoDe, rangos } from '../../ui/edades.js';
import { acciones } from '../components.js';

/*
 * La edad aproximada, con las columnas de Kiki (las mismas de la página de Edad). La fecha de
 * nacimiento se pide más adelante, en los datos de la atleta, y ahí se revisa que calce con el grupo.
 */
export function pasoEdad() {
  const r = rangos(filtrarGrupos(state.sede, { modalidad: state.modalidad, soloIngreso: true }));
  const sel = state.edad == null ? null : rangoDe(state.edad, r)?.[0] ?? null;
  return `
    <h2 tabindex="-1">¿Qué edad tiene?</h2>
    <p class="lead">Toque la edad de su atleta y le mostramos los grupos que son para ella.</p>
    <div class="edades edades-paso" role="group" aria-label="Edad">
      ${columnasEdad(r, sel)}
    </div>
    ${acciones('next', sel != null)}`;
}
