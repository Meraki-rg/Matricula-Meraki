import { PASOS } from '../config/constants.js';

// Estado del asistente de matrícula.
const inicial = () => ({
  paso: 0,
  sede: null,
  modalidad: null,
  nac: '',
  grupo: null,
  /** Los días escogidos en Horarios para un grupo de "uno o ambos días" (null = no aplica / no se sabe). */
  dias: null,
  datos: {},
  /** Lo que ya viene escogido desde la navegación (y por eso se salta en el asistente). */
  fijos: { sede: false, modalidad: false },
  /** Dirección de la última transición entre pasos: 'adelante' | 'atras'. */
  dir: 'adelante',
  celebrado: false,
});

export const state = inicial();

export function resetState() {
  Object.assign(state, inicial());
}

/** Pasos que el asistente muestra, según lo que ya viene escogido. */
export const pasosActivos = () =>
  PASOS.filter((p) => !(p.id === 'sede' && state.fijos.sede) && !(p.id === 'modalidad' && state.fijos.modalidad));

/** Id del paso actual, o 'exito' si la matrícula ya se registró. */
export const pasoActual = () => pasosActivos()[state.paso]?.id ?? 'exito';

/**
 * Prepara el asistente al entrar a la matrícula desde una ruta.
 * Si la sede o modalidad preescogidas cambian (o se terminó una matrícula), empieza de cero;
 * si no, conserva el avance.
 */
export function prepararMatricula({ sede = null, modalidad = null, grupo = null, dias = null } = {}) {
  const cambia =
    state.fijos.sede !== !!sede ||
    (sede && state.sede !== sede) ||
    state.fijos.modalidad !== !!modalidad ||
    (modalidad && state.modalidad !== modalidad) ||
    (grupo && state.grupo !== grupo) ||
    (dias && String(state.dias) !== String(dias)) ||
    pasoActual() === 'exito';
  if (!cambia) return;
  resetState();
  if (sede) {
    state.sede = sede;
    state.fijos.sede = true;
  }
  if (modalidad) {
    state.modalidad = modalidad;
    state.fijos.modalidad = true;
  }
  if (grupo) {
    state.grupo = grupo;
    state.dias = dias;
  }
}

/** Empieza otra matrícula con la misma sede y modalidad preescogidas. */
export function nuevaMatricula() {
  const { sede, modalidad, fijos } = state;
  resetState();
  state.fijos = { ...fijos };
  if (fijos.sede) state.sede = sede;
  if (fijos.modalidad) state.modalidad = modalidad;
}
