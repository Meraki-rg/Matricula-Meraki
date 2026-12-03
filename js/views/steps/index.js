import { pasoSede } from './sede.js';
import { pasoEdad } from './edad.js';
import { pasoGrupo } from './grupo.js';
import { pasoDatos } from './datos.js';
import { pasoConfirmar } from './confirmar.js';
import { pasoExito } from './exito.js';

/** Vistas del asistente, indexadas por número de paso. */
export const PASOS_VISTAS = [pasoSede, pasoEdad, pasoGrupo, pasoDatos, pasoConfirmar, pasoExito];
