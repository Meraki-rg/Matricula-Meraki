import { PASOS } from '../config/constants.js';
import { edadElegida, esPrimeraVez } from '../services/eleccion.js';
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
  /** El código de beca u oferta que canjeó para esta atleta ({ codigo, nombre, porcentaje, aplica_a, quedan }), o null. */
  codigo: null,
  /** ¿Está abierta la pantalla para canjear un código? (dentro del paso Cuenta) */
  canje: false,
  /**
   * Las atletas que se matriculan juntas (hermanas) y cuál se está llenando. Lo de esa vive aquí arriba
   * (modalidad, grupo, datos…) y su lugar en la lista se guarda al pasar a otra: para leerlas todas, atletas().
   */
  atletas: [null],
  cual: 0,
  /** La ruta con la que se entró (para saber si, al volver, escogió otro grupo). */
  ruta: '',
  /** El comprobante del SINPE: { nombre, tipo, datos (data: URL) }. */
  comprobante: null,
  /** Lo que ya viene escogido desde la navegación (y por eso se salta en el asistente). */
  fijos: { sede: false, modalidad: false, grupo: false, camino: false },
  /** Dirección de la última transición entre pasos: 'adelante' | 'atras'. */
  dir: 'adelante',
  celebrado: false,
  /** El número de este envío (se pone al tocar «Terminar»): si se reintenta, la base no lo guarda dos veces. */
  envio: null,
  /** ¿Viene de un borrador? null, 'si' o 'pago' (ya había llegado a la pantalla de pago). */
  recuperado: null,
});

export const state = inicial();

export function resetState() {
  Object.assign(state, inicial());
}

/** ¿Se están matriculando varias hermanas? */
export const sonVarias = () => state.atletas.length > 1;

/** Los pasos que se llenan una sola vez aunque sean varias hermanas. */
const DE_LA_FAMILIA = ['correo', 'reglamento', 'responsable', 'familia'];

/** Viene de Horarios con un grupo de nivel (no es para nuevas): hay que confirmar que ya está en ese nivel. */
// (si ya contestó en el recorrido que ya entrena, no se vuelve a preguntar)
export const confirmaNivel = () => state.fijos.grupo && !state.fijos.camino && !abierto(getGrupo(state.grupo) ?? {});

/** Pasos que el asistente muestra, según lo que ya viene escogido, la modalidad y si es nueva o ya entrena. */
export const pasosActivos = () => {
  const comp = state.modalidad === 'competitiva';
  return PASOS.filter(({ id }) =>
    !(id === (sonVarias() ? 'otra' : 'resumen')) &&
    !(state.cual > 0 && DE_LA_FAMILIA.includes(id)) &&
    !(id === 'nivel' && state.cual > 0 && state.fijos.camino) &&
    !(id === 'sede' && state.fijos.sede) &&
    !(id === 'modalidad' && state.fijos.modalidad) &&
    !(id === 'nivel' && (!comp || (state.fijos.grupo && !confirmaNivel()))) &&
    !(id === 'edad' && (state.fijos.grupo || (comp && state.camino === 'nivel'))) &&
    !(id === 'grupo' && state.fijos.grupo));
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
  const ruta = JSON.stringify([sede, modalidad, grupo, dias, tipo]);
  if (sonVarias() && !termino) {
    // varias hermanas: salir y volver no borra nada; si escogió otro grupo en Horarios, es para la que está llenando
    if (ruta === state.ruta || !grupo) return;
    Object.assign(state, { ruta, sede, modalidad, grupo, dias, camino: tipo, comprobante: null, paso: 0, alcanzado: 0, dir: 'adelante' });
    state.fijos = { sede: true, modalidad: !!modalidad, grupo: true, camino: !!tipo };
    return;
  }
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
  const { datos, codigo, envio, recuperado } = termino ? { datos: {}, codigo: null, envio: null, recuperado: null } : state;
  resetState();
  Object.assign(state, { datos, codigo, envio, recuperado });
  state.ruta = ruta;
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

// ── varias hermanas ──────────────────────────────────────────────────────────────────────────

/** Lo que es de cada atleta; lo demás (correo, quien llena, la familia…) se comparte entre las hermanas. */
const DE_LA_ATLETA = ['nombre', 'nac', 'nacD', 'nacM', 'nacA', 'nacionalidad', 'pais', 'docTipo', 'cedula',
  'provincia', 'canton', 'distrito', 'direccionExacta',
  'sangre', 'mano', 'centro', 'salud', 'saludDetalle', 'lesiones', 'lesionesDetalle', 'fotos'];

/** La atleta que se está llenando, como se guarda en la lista. */
const laDeAhora = () => ({
  sede: state.sede, modalidad: state.modalidad, edad: state.edad, camino: state.camino, grupo: state.grupo, dias: state.dias,
  codigo: state.codigo, fijos: { ...state.fijos },
  datos: Object.fromEntries(DE_LA_ATLETA.filter((k) => k in state.datos).map((k) => [k, state.datos[k]])),
});

/** Todas las atletas, en orden. */
export const atletas = () => state.atletas.map((a, i) => (i === state.cual ? laDeAhora() : a));

/** Los datos que comparten las hermanas. */
export const datosFamilia = () => Object.fromEntries(Object.entries(state.datos).filter(([k]) => !DE_LA_ATLETA.includes(k)));

/** Pone una atleta en el asistente (los datos de la familia se quedan). */
export function poner(lista, i) {
  const { datos, ...a } = lista[i];
  Object.assign(state, a, { atletas: lista, cual: i, datos: { ...datosFamilia(), ...datos } });
}

/** Deja el asistente en las fichas (o en «¿Otra atleta?», si quedó una sola), con todos los pasos ya hechos. */
function alFinal() {
  state.alcanzado = pasosActivos().length - 1;
  state.paso = indicePaso(sonVarias() ? 'resumen' : 'otra');
}

/** Le pone (o le quita, con null) un código a una de las atletas. */
export function ponerCodigo(i, codigo) {
  if (i === state.cual) state.codigo = codigo;
  else state.atletas[i].codigo = codigo;
}

/** Agrega otra hermana y empieza a llenarla: misma sede y dirección, lo demás en blanco. */
export function agregarAtleta() {
  const lista = atletas();
  const { provincia = '', canton = '', distrito = '', direccionExacta = '' } = state.datos;
  const nuevaFamilia = esPrimeraVez(); // la primera vez en Meraki no se pregunta si ya entrena: es nueva
  lista.push({
    sede: state.sede, modalidad: null, edad: null, camino: nuevaFamilia ? 'nueva' : null, grupo: null, dias: null, codigo: null,
    fijos: { sede: true, modalidad: false, grupo: false, camino: nuevaFamilia },
    datos: { provincia, canton, distrito, direccionExacta },
  });
  poner(lista, lista.length - 1);
  Object.assign(state, { paso: 0, alcanzado: 0, comprobante: null });
}

/** Vuelve a abrir una atleta para corregirla. */
export function abrirAtleta(i) {
  poner(atletas(), i);
  alFinal();
  state.paso = indicePaso('su-grupo');
}

export function quitarAtleta(i) {
  const lista = atletas();
  lista.splice(i, 1);
  poner(lista, Math.min(state.cual > i ? state.cual - 1 : state.cual, lista.length - 1));
  state.comprobante = null; // el monto cambió
  alFinal();
}
