import { pasoSede } from './sede.js';
import { pasoModalidad } from './modalidad.js';
import { pasoEdad } from './edad.js';
import { pasoGrupo } from './grupo.js';
import { pasoAtleta, pasoFamilia, pasoReglamento } from './datos.js';
import { pasoConfirmar } from './confirmar.js';
import { pasoExito } from './exito.js';

/** Vistas del asistente, por id de paso. */
export const PASOS_VISTAS = {
  sede: pasoSede,
  modalidad: pasoModalidad,
  edad: pasoEdad,
  grupo: pasoGrupo,
  atleta: pasoAtleta,
  familia: pasoFamilia,
  reglamento: pasoReglamento,
  confirmar: pasoConfirmar,
  exito: pasoExito,
};
