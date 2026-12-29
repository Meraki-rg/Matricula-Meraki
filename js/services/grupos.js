import { DIAS, GRUPOS } from '../data/grupos.js';
import { MODALIDADES } from '../data/modalidades.js';
import { SEDES } from '../data/sedes.js';
import { crc } from '../utils/format.js';
import { getRegistros } from './storage.js';
import { backendListo, rpc } from './supabase.js';

export const getGrupo = (id) => GRUPOS.find((g) => g.id === id);
export const getSede = (id) => SEDES.find((s) => s.id === id);
export const getModalidad = (id) => MODALIDADES.find((m) => m.id === id);
export const gruposDeSede = (sedeId) => GRUPOS.filter((g) => g.sede === sedeId);

/** Grupo al que se puede matricular directamente (los niveles avanzados los asigna la entrenadora). */
export const abierto = (g) => g.ingreso !== false;

/** Grupos de una sede, opcionalmente filtrados por modalidad, edad, día y si aceptan ingreso directo. */
export const filtrarGrupos = (sedeId, { modalidad, edad, dia, soloIngreso } = {}) =>
  gruposDeSede(sedeId).filter(
    (g) =>
      (!modalidad || g.modalidad === modalidad) &&
      (edad == null || (g.min != null && edad >= g.min && edad <= g.max)) &&
      (!dia || g.dias.includes(dia)) &&
      (!soloIngreso || abierto(g)),
  );

/*
 * Matrículas por grupo que ya están en la base de datos (las anuladas no cuentan). Mientras no
 * llegan (o si no hay backend), se cuentan las que se enviaron en esta visita.
 */
let enLinea = null;

/** Pide cuántas van y el máximo de cada grupo (se cambia en el panel). Devuelve true si cambió algo; sin internet, queda lo que había. */
export async function cargarOcupacion() {
  if (!backendListo()) return false;
  const foto = () => JSON.stringify(GRUPOS.map((g) => [enLinea?.[g.id] ?? 0, g.cupo]));
  const antes = foto();
  try {
    const lista = await rpc('ocupacion');
    enLinea = Object.fromEntries(lista.map((f) => [f.grupo, f.ocupados]));
    for (const f of lista) {
      const g = getGrupo(f.grupo);
      if (g && f.maximo != null) g.cupo = f.maximo;
    }
  } catch { return false; }
  return foto() !== antes;
}
export function sumarOcupado(grupo) {
  if (enLinea) enLinea[grupo] = (enLinea[grupo] ?? 0) + 1;
}

/** Cupos ocupados: los iniciales (alumnas que ya estaban) más las matrículas registradas. */
export const ocupados = (g) => g.ocup + (enLinea ? enLinea[g.id] ?? 0 : getRegistros().filter((r) => r.grupo === g.id).length);

/** Cupos libres (nunca negativo). */
export const libres = (g) => Math.max(0, g.cupo - ocupados(g));

/** "Lun y Mié", "Lun, Mié y Vie"; con o=true: "Mar y/o Jue". */
export function diasTexto(dias, o = false) {
  const n = dias.map((d) => DIAS[d][1]);
  return n.length > 1 ? `${n.slice(0, -1).join(', ')} ${o ? 'y/o' : 'y'} ${n.at(-1)}` : n[0];
}

/** Hora de la clase; si cada día tiene su hora: "Mar 5:30 – 7:00 pm y/o Sáb 11:00 am – 12:30 pm". */
export const horaTexto = (g) =>
  g.tramos ? g.tramos.map((t) => `${diasTexto(t.dias)} ${t.hora}`).join(g.o ? ' y/o ' : ' · ') : g.hora;

/** La hora de la clase de un día (si cada día tiene su hora, la de ese día). */
export const horaDelDia = (g, dia) => g.tramos?.find((t) => t.dias.includes(dia))?.hora ?? g.hora;

/** "Mar 5:30 – 7:00 pm · Sáb 11:00 am – 12:30 pm": el horario solo de los días a los que viene. */
export const horarioDeDias = (g, dias) => dias.map((d) => `${DIAS[d][1]} ${horaDelDia(g, d)}`).join(' · ');

/** "Lun y Mié · 3:00 – 4:00 pm" */
export const horarioTexto = (g) => (g.tramos ? horaTexto(g) : `${diasTexto(g.dias, g.o)} · ${g.hora}`);

/** "5–8 años", "12 años o más", "Según nivel". */
export const edadTexto = (g) =>
  g.min == null ? 'Según nivel' : g.max >= 99 ? `${g.min} años o más` : `${g.min}–${g.max} años`;

/** Enlaces de mapas de una sede (usa los exactos si existen). */
export function enlacesMapa(s) {
  const q = encodeURIComponent(s.mapa);
  return {
    // Google Maps abre con la sede como destino (y la ruta desde donde está la persona)
    maps: s.maps || `https://www.google.com/maps/dir/?api=1&destination=${q}`,
    waze: s.waze || `https://waze.com/ul?q=${q}&navigate=yes`,
    embed: `https://www.google.com/maps?q=${q}&output=embed`,
    /** El mapa de adentro con la ruta desde un punto (lat, lng) hasta la sede. */
    ruta: (lat, lng) => `https://maps.google.com/maps?saddr=${lat},${lng}&daddr=${q}&output=embed`,
  };
}

/** "₡16 000" o, si depende de los días, "₡22 000 (1 día) o ₡28 000 (2 días)". */
/** La mensualidad según cuántos días viene (para los grupos de "uno o ambos días"). */
export const precioPorDias = (g, n) => (g.precios ? (g.precios[Math.min(n, g.precios.length) - 1]?.[1] ?? g.precio) : g.precio);

/** El grupo deja escoger uno o varios de sus días (y la mensualidad cambia según cuántos). */
export const escogeDias = (g) => Boolean(g?.o && g.dias.length > 1 && g.precios);

/**
 * Las formas de matricular un grupo, cada una con sus días: en los de "uno o ambos días", solo
 * cada día por aparte y todos juntos (miércoles · viernes · miércoles y viernes); en los demás, una.
 */
export const opcionesDias = (g) => (escogeDias(g) ? [...g.dias.map((d) => [d]), [...g.dias]] : [[...g.dias]]);

/** "Martes y jueves". */
export const nombresDeDias = (dias) => {
  const n = dias.map((d) => DIAS[d][2].toLowerCase());
  const t = n.length > 1 ? `${n.slice(0, -1).join(', ')} y ${n.at(-1)}` : n[0];
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const precioTexto = (g) =>
  g.precios ? g.precios.map(([etq, monto]) => `${crc(monto)} (${etq})`).join(' o ') : crc(g.precio);
