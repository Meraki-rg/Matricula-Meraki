import { pasoSede } from './sede.js';
import { pasoModalidad } from './modalidad.js';
import { pasoEdad } from './edad.js';
import { pasoNivel } from './nivel.js';
import { pasoGrupo } from './grupo.js';
import { pasoAtleta, pasoCorreo, pasoDetalles, pasoFamilia, pasoFotos, pasoReglamento, pasoResponsable } from './datos.js';
import { pasoSuGrupo } from './su-grupo.js';
import { pasoPago } from './pago.js';
import { pasoExito } from './exito.js';

/** Vistas del asistente, por id de paso. */
export const PASOS_VISTAS = {
  sede: pasoSede,
  modalidad: pasoModalidad,
  nivel: pasoNivel,
  edad: pasoEdad,
  grupo: pasoGrupo,
  correo: pasoCorreo,
  reglamento: pasoReglamento,
  responsable: pasoResponsable,
  'su-grupo': pasoSuGrupo,
  atleta: pasoAtleta,
  detalles: pasoDetalles,
  familia: pasoFamilia,
  fotos: pasoFotos,
  pago: pasoPago,
  exito: pasoExito,
};
