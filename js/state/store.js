import { PASOS } from '../config/constants.js';
import { edadElegida } from '../services/eleccion.js';
import { abierto, getGrupo } from '../services/grupos.js';

// Estado del asistente de matrícula.
const inicial = () => ({
  paso: 0,
  /** El paso más lejano al que ha llegado (hasta ahí se puede volver a saltar con las bolitas). */
  alcanzado: 0,
  sede: null,
  modalidad: null,
  /** La edad aproximada (la menor del rango que tocó con Kiki); la real sale de la fecha de nacimiento. */
  edad: null,
  /** Competitiva: 'nueva' (empieza en Pre Nivel o Nivel 1, según la edad) o 'nivel' (ya entrena: escoge su nivel). */
  camino: null,
  grupo: null,
  /** Los días escogidos en Horarios para un grupo de "uno o ambos días" (null = no aplica / no se sabe). */
  dias: null,
  datos: {},
  /** El comprobante del SINPE: { nombre, tipo, datos (data: URL) }. */
  comprobante: null,
  /** Lo que ya viene escogido desde la navegación (y por eso se salta en el asistente). */
  fijos: { sede: false, modalidad: false, grupo: false, camino: false },
  /** Dirección de la última transición entre pasos: 'adelante' | 'atras'. */
  dir: 'adelante',
  celebrado: false,
});

export const state = inicial();

export function resetState() {
  Object.assign(state, inicial());
}

/** Viene de Horarios con un grupo de nivel (no es para nuevas): hay que confirmar que ya está en ese nivel. */
// (si ya contestó en el recorrido que ya entrena, no se vuelve a preguntar)
export const confirmaNivel = () => state.fijos.grupo && !state.fijos.camino && !abierto(getGrupo(state.grupo) ?? {});

/** Pasos que el asistente muestra, según lo que ya viene escogido, la modalidad y si es nueva o ya entrena. */
export const pasosActivos = () => {
  const comp = state.modalidad === 'competitiva';
  return PASOS.filter(({ id }) =>
    !(id === 'sede' && state.fijos.sede) &&
    !(id === 'modalidad' && state.fijos.modalidad) &&
    !(id === 'nivel' && (!comp || (state.fijos.grupo && !confirmaNivel()))) &&
    !(id === 'edad' && (state.fijos.grupo || (comp && state.camino === 'nivel'))) &&
    !(id === 'grupo' && state.fijos.grupo) &&
    !(id === 'grupal' && !comp));
};

/** Id del paso actual, o 'exito' si la matrícula ya se registró. */
export const pasoActual = () => pasosActivos()[state.paso]?.id ?? 'exito';

/** Índice de un paso entre los que se muestran (-1 si no está). */
export const indicePaso = (id) => pasosActivos().findIndex((p) => p.id === id);

/**
 * Prepara el asistente al entrar a la matrícula desde una ruta.
 * Si la sede, la modalidad o el grupo cambian (o se terminó una matrícula), empieza de cero, pero
 * conserva lo que ya había escrito (si vuelve a escoger la edad y el grupo no tiene que escribir todo
 * otra vez); si no cambia nada, conserva el avance.
 */
export function prepararMatricula({ sede = null, modalidad = null, grupo = null, dias = null, tipo = null } = {}) {
  if (modalidad !== 'competitiva' || !['nueva', 'nivel'].includes(tipo)) tipo = null;
  const termino = pasoActual() === 'exito';
  const cambia =
    state.fijos.sede !== !!sede ||
    (sede && state.sede !== sede) ||
    state.fijos.modalidad !== !!modalidad ||
    (modalidad && state.modalidad !== modalidad) ||
    state.fijos.grupo !== !!grupo ||
    (grupo && state.grupo !== grupo) ||
    (dias && String(state.dias) !== String(dias)) ||
    state.fijos.camino !== !!tipo ||
    (tipo && state.camino !== tipo) ||
    termino;
  if (!cambia) return;
  const datos = termino ? {} : state.datos;
  resetState();
  state.datos = datos;
  state.edad = edadElegida();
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
    state.fijos.grupo = true;
  }
  if (tipo) {
    // ya contestó en el recorrido si es nueva o ya entrena
    state.camino = tipo;
    state.fijos.camino = true;
  }
}

