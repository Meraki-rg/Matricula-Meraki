import { CONTENIDO } from '../../data/contenido.js';
import { state } from '../../state/store.js';
import { esc } from '../../utils/format.js';
import { acciones } from '../components.js';
import { opcionesModalidad } from '../elegida.js';

/** La misma pantalla de quien ya es parte de Meraki (#modalidad): al tocar una, sigue de una vez. */
export function pasoModalidad() {
  return `
    <h2 tabindex="-1">${esc(CONTENIDO.elegida.escogerTitulo)}</h2>
    <p class="lead">Escójala y le mostramos solo los grupos que le sirven. ${state.cual > 0 ? '' : `<a href="${state.sede ? `#sede/${state.sede}/modalidades` : '#modalidades'}">Comparar modalidades</a>`}</p>
    ${opcionesModalidad(state.modalidad, { enlace: false })}
    ${acciones(null)}`;
}
