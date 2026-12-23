import { MATRICULA } from '../config/constants.js';
import { backendListo, rpc } from './supabase.js';

/*
 * La promoción activa hoy (la que la academia encendió en la administración), o null si no hay.
 * Aquí se calcula lo que ve la familia; al enviar, registrar_matricula() vuelve a sacar la cuenta en
 * la base de datos y no acepta un descuento que no exista.
 */
let vigente = null;

export const promocion = () => vigente;

/** Pregunta cuál promoción hay hoy. Devuelve true si cambió algo; sin internet, queda la que había. */
export async function cargarPromocion() {
  if (!backendListo()) return false;
  try {
    const nueva = (await rpc('promocion_vigente'))?.[0] ?? null;
    const cambio = JSON.stringify(nueva) !== JSON.stringify(vigente);
    vigente = nueva;
    return cambio;
  } catch {
    return false;
  }
}

const parte = (monto, p, a) => (p && (p.aplica_a === a || p.aplica_a === 'ambas') ? Math.round((monto * p.porcentaje) / 100) : 0);

/** Cuánto se rebaja de la matrícula y de la primera mensualidad. */
export const rebajas = (mensual, p = vigente) => ({ matricula: parte(MATRICULA, p, 'matricula'), mensualidad: parte(mensual, p, 'mensualidad') });

/** "en la matrícula", para decir a qué se le aplica. */
export const enQue = (p) => ({ matricula: 'en la matrícula', mensualidad: 'en la primera mensualidad', ambas: 'en la matrícula y en la primera mensualidad' })[p.aplica_a];
