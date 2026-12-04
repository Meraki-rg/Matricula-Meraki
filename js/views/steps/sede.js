import { SEDES } from '../../data/sedes.js';
import { abierto, gruposDeSede, libres } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { acciones, imagen } from '../components.js';
import { icono } from '../icons.js';

export function pasoSede() {
  const opciones = SEDES.map((s) => {
    const conEspacio = gruposDeSede(s.id).filter((g) => abierto(g) && libres(g)).length;
    return `
      <button class="opt opt-grande tono-${s.color}" data-sede="${s.id}" aria-pressed="${state.sede === s.id}">
        <span class="opt-img">${imagen(s.aparato)}</span>
        <b>${s.nombre}</b>
        <small>${icono('pin')} ${s.lugar}</small>
        <small>${conEspacio} grupos con espacio</small>
        <span class="opt-check">${icono('check')}</span>
      </button>`;
  }).join('');

  return `
    <h2 tabindex="-1">¿En cuál sede?</h2>
    <p class="lead">Escoja dónde va a entrenar.</p>
    <div class="opts">${opciones}</div>
    ${acciones('next', !!state.sede)}`;
}
