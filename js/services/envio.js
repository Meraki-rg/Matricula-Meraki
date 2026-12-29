import { MATRICULA } from '../config/constants.js';
import { CONTENIDO } from '../data/contenido.js';
import { edadDe } from '../utils/dates.js';
import { getGrupo, getModalidad, getSede, horarioDeDias, nombresDeDias, sumarOcupado } from './grupos.js';
import { backendListo, rpc, subirArchivo } from './supabase.js';
import { quienesWhats } from '../views/steps/datos.js';

/*
 * Envía cada matrícula a la academia (Supabase): primero sube el comprobante del SINPE al
 * almacenamiento privado y luego registra la matrícula con registrar_matricula(), que revisa todo en
 * la base de datos. La "fila" (cada llave es una columna, en este orden) es lo que después sale en el
 * Excel de la página de administración (admin.html).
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
    // de otro país: el documento va con su tipo y el país ("DIMEX 123456789012 · Nicaragua")
    'Cédula de quien llena': r.respNacionalidad === 'Otro país' ? `${r.respDocTipo} ${r.respCedula} · ${r.respPais}` : r.respCedula,
    'Sede': getSede(r.sede)?.nombre ?? r.sede,
    'Modalidad': getModalidad(r.modalidad)?.nombre ?? r.modalidad,
    // los conjuntos y tríos ya no se preguntan en la matrícula (la academia los trabaja aparte)
    'Modalidad grupal': 'No aplica',
    'Grupo': g?.nombre ?? r.grupo,
    'Nueva o ya entrena': r.modalidad !== 'competitiva' ? 'No aplica'
      : r.camino === 'nivel' ? 'Ya entrena (nivel de la entrenadora)'
      : g?.ingreso === false ? 'Ya entrena (nivel de la entrenadora)'
      : r.camino === 'nueva' ? 'Nueva en competitiva' : 'Sin indicar (escogió el grupo en Horarios)',
    'Días': nombresDeDias(dias),
    'Cantidad de días': dias.length,
    'Horario': g ? horarioDeDias(g, dias) : '',
    'Atleta': r.nombre,
    'Fecha de nacimiento': r.nac,
    'Edad': edadDe(r.nac) ?? '',
    'Cédula': r.cedula,
    'Nacionalidad': r.nacionalidad === 'Otro país' ? r.pais : 'Costarricense',
    'Tipo de documento': r.nacionalidad === 'Otro país' ? r.docTipo : 'Cédula',
    'Tipo de sangre': r.sangre ?? '',
    'Mano predominante': r.mano ?? '',
    'Dirección': [r.provincia, r.canton, r.distrito].filter(Boolean).join(', '),
    // las señas (opcional): solo se ven en la ficha de la atleta en la administración, no van en los Excel
    'Dirección exacta': r.direccionExacta ?? '',
    'Centro educativo': r.centro ?? '',
    'Enfermedad o condición': detalle('salud'),
    'Lesiones o quebraduras': detalle('lesiones'),
    'Mamá': madre,
    'Teléfono mamá': madreTel,
    'Papá': padre,
    'Teléfono papá': padreTel,
    'Encargado(a)': encargado,
    'Parentesco': fam.includes('encargado') ? r.parentesco : '',
    'Teléfono encargado(a)': encargadoTel,
    // 1 o 2 personas por atleta: "Mamá: Ana (8888-8888); Papá: Luis (7777-7777)"
    'Grupo de WhatsApp': quienesWhats(r).map((w) => `${ROL[w]}: ${r[w]} (${r[`${w}Tel`]})`).join('; '),
    'Autoriza fotos': r.fotos,
    'Matrícula': MATRICULA,
    'Mensualidad': r.mensual,
    'Total pagado': r.total,
  };
}

const EXTENSION = {
  'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp', 'image/heic': 'heic', 'image/heif': 'heif', 'application/pdf': 'pdf',
};

/** El tipo del comprobante (algunos celulares no lo dicen: se adivina por la extensión). */
function tipoDe(c) {
  if (EXTENSION[c.tipo]) return c.tipo;
  const ext = c.nombre.split('.').pop().toLowerCase();
  return Object.keys(EXTENSION).find((t) => EXTENSION[t] === ext || (ext === 'jpeg' && t === 'image/jpeg')) ?? '';
}

/**
 * Manda la matrícula (o las de varias hermanas, con el mismo comprobante: llegan todas o ninguna). Devuelve true si llegó, null si todavía no hay backend configurado; si no se
 * pudo, lanza un error con un mensaje para la familia. Si el comprobante ya había subido en un
 * intento anterior, no lo vuelve a subir. envio: el número de este envío, el mismo en cada reintento: si
 * ya había quedado guardada (se cayó el internet antes de la respuesta), la base no la repite.
 */
export async function enviarMatricula(registros, comprobante, trampa, envio) {
  if (!backendListo()) return null;
  if (trampa) return true; // un robot llenó el campo escondido: se hace como que salió
  // comprobante es null solo cuando no hay nada que pagar (un código que cubre todo)
  const tipo = comprobante && tipoDe(comprobante);
  if (tipo === '') throw new Error('El comprobante tiene que ser una foto o un PDF.');
  if (comprobante && !comprobante.subido) {
    const blob = new Blob([await (await fetch(comprobante.datos)).arrayBuffer()], { type: tipo });
    const nombre = `${crypto.randomUUID()}.${EXTENSION[tipo]}`;
    await subirArchivo('comprobantes', nombre, blob);
    comprobante.subido = nombre;
  }
  const matriculas = registros.map((r) => ({
    envio,
    codigo_pago: r.codigoPago,
    sede: r.sede,
    modalidad: r.modalidad,
    grupo: r.grupo,
    atleta: r.nombre,
    correo: r.correo,
    total: r.total,
    promocion: r.promocion,
    ...(r.codigo ? { codigo: r.codigo } : {}),
    datos: filaDeMatricula(r),
    comprobante: comprobante?.subido ?? null,
  }));
  if (matriculas.length > 1) await rpc('registrar_hermanas', { matriculas });
  else await rpc('registrar_matricula', { matricula: matriculas[0] });
  registros.forEach((r) => sumarOcupado(r.grupo));
  return true;
}

/** El comprobante como archivo, con el nombre de la atleta (para compartirlo por WhatsApp). */
export function archivoComprobante(c, atleta) {
  const tipo = tipoDe(c);
  const bytes = Uint8Array.from(atob(c.datos.slice(c.datos.indexOf(',') + 1)), (x) => x.charCodeAt(0));
  return new File([bytes], `Comprobante ${atleta}.${EXTENSION[tipo] ?? 'jpg'}`, { type: tipo });
}

/** ¿Este dispositivo deja compartir ese archivo con otra aplicación? */
export const sePuedeCompartir = (archivo) => !!navigator.canShare?.({ files: [archivo] });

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
