import { HOJA_URL, MATRICULA } from '../config/constants.js';
import { CONTENIDO } from '../data/contenido.js';
import { edadDe } from '../utils/dates.js';
import { getGrupo, getModalidad, getSede, horarioDeDias, nombresDeDias } from './grupos.js';

/*
 * Envía cada matrícula a la hoja de cálculo de la academia en Google Drive, por medio de una
 * aplicación web de Google Apps Script (el código está en apps-script/Codigo.gs). Cada sede tiene su
 * pestaña y cada llave de la fila es una columna (en este orden). El comprobante del SINPE va aparte
 * (en _comprobante): Apps Script lo guarda en una carpeta de Drive y pone el enlace en la columna
 * «Comprobante».
 */

const F = CONTENIDO.formulario;
const ROL = { madre: 'Mamá', padre: 'Papá', encargado: 'Encargado(a)' };

/** La fila de la hoja: { 'Columna': valor } en el orden en que se ven las columnas. */
export function filaDeMatricula(r) {
  const g = getGrupo(r.grupo);
  const dias = r.dias?.length ? r.dias : g?.dias ?? [];
  const fam = r.familia ?? [];
  const persona = (rol) => (fam.includes(rol) ? [r[rol], r[`${rol}Tel`]] : ['', '']);
  const [madre, madreTel] = persona('madre');
  const [padre, padreTel] = persona('padre');
  const [encargado, encargadoTel] = persona('encargado');
  const detalle = (id) => (r[id] === 'Sí' ? `Sí: ${r[`${id}Detalle`]}` : r[id]);
  return {
    'Código de pago': r.codigoPago,
    'Correo': r.correo,
    'Acepta el reglamento': (r.compromisos?.length ?? 0) >= F.reglamento.compromisos.length ? 'Sí' : 'No',
    'Llena la matrícula': r.respNombre,
    'Cédula de quien llena': r.respCedula,
    'Sede': getSede(r.sede)?.nombre ?? r.sede,
    'Modalidad': getModalidad(r.modalidad)?.nombre ?? r.modalidad,
    'Modalidad grupal': r.modalidad === 'competitiva' ? r.grupal : 'No aplica',
    'Grupo': g?.nombre ?? r.grupo,
    'Días': nombresDeDias(dias),
    'Cantidad de días': dias.length,
    'Horario': g ? horarioDeDias(g, dias) : '',
    'Atleta': r.nombre,
    'Fecha de nacimiento': r.nac,
    'Edad': edadDe(r.nac) ?? '',
    'Cédula': r.cedula,
    'Enfermedad o condición': detalle('salud'),
    'Lesiones o quebraduras': detalle('lesiones'),
    'Mamá': madre,
    'Teléfono mamá': madreTel,
    'Papá': padre,
    'Teléfono papá': padreTel,
    'Encargado(a)': encargado,
    'Parentesco': fam.includes('encargado') ? r.parentesco : '',
    'Teléfono encargado(a)': encargadoTel,
    'Grupo de WhatsApp': r.whatsapp ? `${ROL[r.whatsapp]}: ${r[r.whatsapp]} (${r[`${r.whatsapp}Tel`]})` : '',
    'Autoriza fotos': r.fotos,
    'Matrícula': MATRICULA,
    'Mensualidad': r.mensual,
    'Total pagado': r.total,
  };
}

/**
 * Manda la fila (y el comprobante). Devuelve true si salió, false si no se pudo, o null si todavía no
 * hay hoja configurada (HOJA_URL vacía). Apps Script no deja leer la respuesta desde otra página
 * (no-cors), así que "salió" quiere decir que el envío llegó a Google sin errores de red.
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

/**
 * Lee el comprobante que escogió. Las fotos se achican (máx. 1600 px, JPG) para que suban rápido;
 * los PDF van tal cual. Devuelve { nombre, tipo, datos } con datos como data: URL.
 */
export async function leerComprobante(archivo) {
  const leer = (blob) => new Promise((ok, mal) => {
    const fr = new FileReader();
    fr.onload = () => ok(fr.result);
    fr.onerror = () => mal(fr.error);
    fr.readAsDataURL(blob);
  });
  if (archivo.type.startsWith('image/')) {
    try {
      const bmp = await createImageBitmap(archivo);
      const k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height));
      const lienzo = document.createElement('canvas');
      lienzo.width = Math.round(bmp.width * k);
      lienzo.height = Math.round(bmp.height * k);
      lienzo.getContext('2d').drawImage(bmp, 0, 0, lienzo.width, lienzo.height);
      bmp.close?.();
      const nombre = archivo.name.replace(/\.[^.]+$/, '') + '.jpg';
      return { nombre, tipo: 'image/jpeg', datos: lienzo.toDataURL('image/jpeg', 0.82) };
    } catch { /* formato que el navegador no sabe dibujar (p. ej. HEIC): va tal cual */ }
  }
  return { nombre: archivo.name, tipo: archivo.type || 'application/octet-stream', datos: await leer(archivo) };
}
