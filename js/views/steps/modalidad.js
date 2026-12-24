import { MODALIDADES } from '../../data/modalidades.js';
import { state } from '../../state/store.js';
import { esc } from '../../utils/format.js';
import { mazasCard, pelotaCard } from '../../ui/aparatos-cards.js';
import { acciones } from '../components.js';
import { icono } from '../icons.js';

export function pasoModalidad() {
  const opciones = MODALIDADES.map((m) => `
    <button class="opt opt-grande opt-modalidad tono-${m.color}" data-modalidad="${m.id}" aria-pressed="${state.modalidad === m.id}">
      ${m.id === 'competitiva' ? mazasCard() : pelotaCard()}
      <b>${esc(m.nombre)}</b>
      <small>${esc(m.resumen)}</small>
      ${m.nota ? `<small class="opt-nota">${esc(m.nota)}</small>` : ''}
      <span class="opt-check">${icono('check')}</span>
    </button>`).join('');

  return `
    <h2 tabindex="-1">¿Qué modalidad?</h2>
    <p class="lead">Así le mostramos solo los grupos que le sirven. ${state.cual > 0 ? '' : `<a href="${state.sede ? `#sede/${state.sede}/modalidades` : '#modalidades'}">Comparar modalidades</a>`}</p>
    <div class="opts">${opciones}</div>
    ${acciones('next', !!state.modalidad)}`;
}
