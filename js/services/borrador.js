import { atletas, datosFamilia, pasoActual, pasosActivos, poner, state } from '../state/store.js';
import { leerDatos, validarDatos } from '../views/steps/datos.js';
import { getGrupo, getSede } from './grupos.js';

/*
 * El borrador de la matrícula: si el celular cierra la página de atrás (por ejemplo, mientras la familia
 * hace el SINPE en la app del banco), al volver sigue donde iba.
 *
 * Queda en sessionStorage: solo en esta pestaña, y se borra al cerrarla, al enviar o a las 24 horas. Lo
 * delicado NO se guarda (documentos, nacimiento, dirección, salud, centro educativo): se vuelve a pedir.
 * Aquí va lo que SÍ se guarda; un campo nuevo se queda por fuera hasta que se agregue a propósito.
 */
const CLAVE = 'meraki-borrador';
const DURA = 24 * 60 * 60 * 1000;
const DE_FAMILIA = ['correo', 'compromisos', 'respNombre', 'respNacionalidad', 'respPais', 'respDocTipo',
  'familia', 'madre', 'madreTel', 'padre', 'padreTel', 'encargado', 'encargadoTel', 'parentesco', 'whatsapp'];
const DE_ATLETA = ['nombre', 'nacionalidad', 'pais', 'docTipo', 'fotos'];

const solo = (datos, llaves) => Object.fromEntries(llaves.filter((k) => k in datos).map((k) => [k, datos[k]]));

export function borrarBorrador() {
  try { sessionStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
}

/** Guarda por dónde va. leer: también lo que está escrito en la pantalla y todavía no ha pasado de paso. */
export function guardarBorrador({ leer = false } = {}) {
  const paso = pasoActual();
  if (paso === 'exito') return borrarBorrador();
  if (!state.sede && !state.modalidad) return;
  if (leer) leerDatos();
  const borrador = {
    cuando: Date.now(),
    paso,
    pagando: paso === 'pago' || state.recuperado === 'pago',
    cual: state.cual,
    ruta: state.ruta,
    envio: state.envio,
    familia: solo(datosFamilia(), DE_FAMILIA),
    atletas: atletas().map((a) => ({ ...a, datos: solo(a.datos, DE_ATLETA) })),
  };
  try { sessionStorage.setItem(CLAVE, JSON.stringify(borrador)); } catch { /* sin almacenamiento */ }
}

/** Lo que le falta a la atleta que está puesta: el id del primer paso sin completar, o null. */
function pasoQueFalta() {
  const listo = {
    sede: () => state.sede,
    modalidad: () => state.modalidad,
    nivel: () => state.camino,
    edad: () => state.edad != null,
    grupo: () => state.grupo,
  };
  return pasosActivos().find(({ id }) => (listo[id] ? !listo[id]() : validarDatos(id, state.datos) !== null))?.id ?? null;
}

/**
 * Pone en el asistente la primera atleta a la que le falta algo, en ese paso. Devuelve true si faltaba.
 * (después de recuperar un borrador, a cada hermana le falta lo delicado)
 */
export function irALoQueFalta() {
  const { cual, paso, alcanzado } = state;
  for (let i = 0; i < state.atletas.length; i++) {
    poner(atletas(), i);
    const falta = pasoQueFalta();
    if (falta) {
      state.paso = pasosActivos().findIndex((p) => p.id === falta);
      state.alcanzado = state.paso;
      return true;
    }
  }
  poner(atletas(), cual);
  Object.assign(state, { paso, alcanzado });
  return false;
}

/** Al abrir la página: si quedó un borrador, lo pone en el asistente. */
export function recuperarBorrador() {
  let b = null;
  try { b = JSON.parse(sessionStorage.getItem(CLAVE)); } catch { /* sin almacenamiento o dañado */ }
  if (!b) return;
  const sirve = Date.now() - b.cuando < DURA && b.atletas?.[b.cual]
    && b.atletas.every((a) => (!a.sede || getSede(a.sede)) && (!a.grupo || getGrupo(a.grupo)));
  if (!sirve) return borrarBorrador();

  Object.assign(state, { ruta: b.ruta, envio: b.envio, datos: b.familia, atletas: b.atletas });
  poner(b.atletas, b.cual);
  // hasta donde iba, o hasta lo primero que hay que volver a llenar
  const pasos = pasosActivos();
  const donde = (id) => { const i = pasos.findIndex((p) => p.id === id); return i < 0 ? pasos.length - 1 : i; };
  const falta = pasoQueFalta();
  state.paso = Math.min(donde(b.paso), falta ? donde(falta) : Infinity);
  state.alcanzado = state.paso;
  // el aviso solo si ya había empezado a escribir
  if (b.familia.correo) state.recuperado = b.pagando ? 'pago' : 'si';
}

/** ¿Hay datos escritos que se perderían al cerrar? */
const aMedias = () => pasoActual() !== 'exito' && Boolean(state.datos.respNombre || state.datos.nombre);

export function initBorrador() {
  recuperarBorrador();
  const guardar = () => guardarBorrador({ leer: true });
  // en el celular, lo último que avisa la página antes de que la cierren es que se escondió
  document.addEventListener('visibilitychange', () => { if (document.hidden) guardar(); });
  addEventListener('pagehide', guardar);
  addEventListener('beforeunload', (e) => {
    guardar();
    if (document.body.dataset.vista === 'matricula' && aMedias()) e.preventDefault();
  });
}
