import { getSede, gruposPorEdad, libres, ocupados } from '../../services/grupos.js';
import { state } from '../../state/store.js';
import { edadDe } from '../../utils/dates.js';
import { crc } from '../../utils/format.js';
import { acciones } from '../components.js';

function tarjetaGrupo(g) {
  const quedan = libres(g);
  const pct = Math.min(100, Math.round((ocupados(g) / g.cupo) * 100));
  return `
    <button class="opt" data-grupo="${g.id}" aria-pressed="${state.grupo === g.id}" ${quedan ? '' : 'disabled'}>
      <b>${g.nombre}</b>
      <small>${g.horario}</small>
      <small>${g.min}–${g.max} años · ${crc(g.precio)} al mes</small>
      <div class="meter"><i class="${quedan ? '' : 'full'}" style="width:${pct}%"></i></div>
      <span class="tag ${quedan ? '' : 'no'}">${quedan ? `Quedan ${quedan} de ${g.cupo}` : 'Grupo lleno'}</span>
    </button>`;
}

export function pasoGrupo() {
  const edad = edadDe(state.nac);
  const grupos = gruposPorEdad(state.sede, edad);
  const contenido = grupos.length
    ? `<div class="opts">${grupos.map(tarjetaGrupo).join('')}</div>`
    : `<p>No hay grupos para ${edad} años en esta sede. Escríbanos por WhatsApp y le avisamos cuando abra uno.</p>`;

  return `
    <h2>Escoja el grupo</h2>
    <p class="lead">${getSede(state.sede).nombre} · ${edad} años</p>
    ${contenido}
    ${acciones('next', !!state.grupo)}`;
}
