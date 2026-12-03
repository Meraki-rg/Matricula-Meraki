import { PASO_EXITO } from '../config/constants.js';
import { state } from '../state/store.js';
import { stepper } from './components.js';
import { PASOS_VISTAS } from './steps/index.js';

export function vistaMatricula() {
  const encabezado = state.paso < PASO_EXITO ? stepper() : '';
  return `<div class="fade">${encabezado}${PASOS_VISTAS[state.paso]()}</div>`;
}
