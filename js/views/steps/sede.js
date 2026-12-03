import { SEDES } from '../../data/sedes.js';
import { gruposDeSede, libres } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { acciones } from '../components.js';

export function pasoSede() {
  const opciones = SEDES.map((s) => {
    const conEspacio = gruposDeSede(s.id).filter(libres).length;
    return `
      <button class="opt" data-sede="${s.id}" aria-pressed="${state.sede === s.id}">
        <b>${s.nombre}</b>
        <small>${s.dir}</small>
        <small>${conEspacio} grupos con espacio</small>
      </button>`;
  }).join('');

  return `
    <h2>¿En cuál sede?</h2>
    <p class="lead">Escoja dónde va a entrenar.</p>
    <div class="opts">${opciones}</div>
    ${acciones('next', !!state.sede)}`;
}
