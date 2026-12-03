import { PASOS } from '../config/constants.js';
import { state } from '../state/store.js';

export const stepper = () => `
  <ol class="steps">
    ${PASOS.map((p, i) => {
      const cls = i === state.paso ? 'on' : i < state.paso ? 'done' : '';
      return `<li class="${cls}">${i + 1}<span>. ${p}</span></li>`;
    }).join('')}
  </ol>`;

/** Barra de acciones (Atrás / Continuar) con área de error. */
export const acciones = (accion, habilitado = true, etiqueta = 'Continuar') => `
  <p class="err" id="err" role="alert"></p>
  <div class="acts">
    ${state.paso ? '<button class="btn ghost" data-a="back">Atrás</button>' : '<span></span>'}
    <button class="btn" data-a="${accion}" ${habilitado ? '' : 'disabled'}>${etiqueta}</button>
  </div>`;

export const nota = () =>
  '<p class="note">Prueba con grupos, horarios y precios de ejemplo. Las matrículas solo se guardan en este navegador.</p>';
