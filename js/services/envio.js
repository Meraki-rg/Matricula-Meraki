import { HOJA_URL, MATRICULA } from '../config/constants.js';
import { CONTENIDO } from '../data/contenido.js';
import { edadDe } from '../utils/dates.js';
import { getGrupo, getModalidad, getSede, horarioTexto, nombresDeDias, precioPorDias } from './grupos.js';

/*
 * Envía cada matrícula a la hoja de cálculo de la academia en Google Drive, por medio de una
 * aplicación web de Google Apps Script (el código está en apps-script/Codigo.gs). Cada sede tiene su
 * pestaña y cada llave de la fila es una columna (en este orden).
 */

const lista = (v) => [].concat(v ?? []).join(', ');

/** La fila de la hoja: { 'Columna': valor } en el orden en que se ven las columnas. */
export function filaDeMatricula(r) {
  const g = getGrupo(r.grupo);
  const porConfirmar = g?.precios && !r.dias?.length; // grupo de "uno o ambos días" sin días escogidos
  const dias = r.dias?.length && g?.precios ? r.dias : g?.dias ?? [];
  const mensual = !g ? '' : porConfirmar ? 'Por confirmar' : precioPorDias(g, dias.length || 1);
  const R = CONTENIDO.formulario.reglamento;
  return {
    'Código': r.cod,
    'Sede': getSede(r.sede)?.nombre ?? r.sede,
    'Modalidad': getModalidad(r.modalidad)?.nombre ?? r.modalidad,
    'Grupo': g?.nombre ?? r.grupo,
    'Días': porConfirmar ? `${nombresDeDias(dias)} (por confirmar)` : nombresDeDias(dias),
    'Cantidad de días': porConfirmar ? 'Por confirmar' : dias.length,
    'Horario': g ? horarioTexto(g) : '',
    'Mensualidad': mensual,
    'Matrícula': MATRICULA,
    'Atleta': r.nombre,
    'Fecha de nacimiento': r.nac,
    'Edad': edadDe(r.nac) ?? '',
    'Cédula': r.cedula,
    'Nacionalidad': r.nacionalidad,
    'Dirección': r.direccion,
    'Centro educativo': r.escuela,
    'Tipo de sangre': r.sangre || 'No sabe',
    'Lateralidad': r.lateralidad,
    'Enfermedad o condición': r.salud,
    'Lesiones o quebraduras': r.lesiones,
    'Madre': r.madre,
    'Cédula madre': r.madreCedula,
    'Teléfono madre': r.madreTel,
    'Padre': r.padre,
    'Cédula padre': r.padreCedula,
    'Teléfono padre': r.padreTel,
    'Encargado': r.encargado,
    'Parentesco': r.parentesco,
    'Teléfono encargado': r.encargadoTel,
    'Correo': r.correo,
    'Llena la matrícula': r.llena,
    'Agregar al chat de WhatsApp': lista(r.whatsapp),
    'Acepta el reglamento': (r.compromisos?.length ?? 0) >= R.compromisos.length ? 'Sí' : 'No',
    'Modalidad grupal': r.modalidad === 'competitiva' ? r.grupal : 'No aplica',
    'Autoriza fotos': r.fotos,
  };
}

/**
 * Manda la fila. Devuelve true si salió, false si no se pudo, o null si todavía no hay hoja
 * configurada (HOJA_URL vacía). Apps Script no deja leer la respuesta desde otra página (no-cors),
 * así que "salió" quiere decir que el envío llegó a Google sin errores de red.
 */
export async function enviarMatricula(fila) {
  if (!HOJA_URL) return null;
  try {
    await fetch(HOJA_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // así no hay "preflight" (Apps Script no lo contesta)
      body: JSON.stringify(fila),
    });
    return true;
  } catch {
    return false;
  }
}
