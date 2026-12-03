import { GRUPOS } from '../data/grupos.js';
import { SEDES } from '../data/sedes.js';
import { getRegistros } from './storage.js';

export const getGrupo = (id) => GRUPOS.find((g) => g.id === id);
export const getSede = (id) => SEDES.find((s) => s.id === id);
export const gruposDeSede = (sedeId) => GRUPOS.filter((g) => g.sede === sedeId);

/** Grupos de una sede aptos para una edad. */
export const gruposPorEdad = (sedeId, edad) =>
  gruposDeSede(sedeId).filter((g) => edad >= g.min && edad <= g.max);

/** Cupos ocupados: los iniciales más las matrículas registradas. */
export const ocupados = (g) => g.ocup + getRegistros().filter((r) => r.grupo === g.id).length;

/** Cupos libres (nunca negativo). */
export const libres = (g) => Math.max(0, g.cupo - ocupados(g));
