/**
 * Matrícula Meraki → hoja de cálculo de Google Drive.
 *
 * Va pegado en el editor de Apps Script de la hoja (Extensiones → Apps Script). Cada matrícula que
 * llega desde la página se anota como una fila nueva, en la pestaña de su sede ("Naranjo" o
 * "San Ramón"; si no existe, la crea). La primera fila son los títulos de las columnas y se arman
 * solos; si la página manda una columna nueva, se agrega al final.
 *
 * El comprobante del SINPE se guarda en Drive (Mi unidad → "Comprobantes de matrícula" → la sede) y en
 * la columna «Comprobante» queda el enlace para abrirlo.
 *
 * Instrucciones completas en LEEME.md.
 */

/** Correo al que llega un aviso por cada matrícula nueva (déjelo vacío para no mandar avisos). */
const AVISAR_A = '';

/** Carpeta de Drive donde se guardan los comprobantes del SINPE (si no existe, se crea). */
const CARPETA = 'Comprobantes de matrícula';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000); // dos matrículas al mismo tiempo no se pisan
  try {
    const datos = JSON.parse(e.postData.contents);
    if (datos._trampa) return responder({ ok: true }); // la llenó un robot: se ignora

    const libro = SpreadsheetApp.getActiveSpreadsheet();
    const nombre = String(datos['Sede'] || 'Matrículas').slice(0, 60);
    const hoja = libro.getSheetByName(nombre) || libro.insertSheet(nombre);
    if (datos._comprobante) datos['Comprobante'] = guardarComprobante(datos._comprobante, nombre);
    const campos = Object.keys(datos).filter((k) => !k.startsWith('_'));

    let titulos = hoja.getLastRow() ? hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0] : [];
    if (!titulos.length) {
      titulos = ['Recibida'].concat(campos);
      hoja.getRange(1, 1, 1, titulos.length).setValues([titulos]).setFontWeight('bold');
      hoja.setFrozenRows(1);
    }
    const nuevos = campos.filter((c) => titulos.indexOf(c) < 0);
    if (nuevos.length) {
      hoja.getRange(1, titulos.length + 1, 1, nuevos.length).setValues([nuevos]).setFontWeight('bold');
      titulos = titulos.concat(nuevos);
    }

    hoja.appendRow(titulos.map((t) => (t === 'Recibida' ? new Date() : limpiar(datos[t]))));

    if (AVISAR_A) {
      MailApp.sendEmail(AVISAR_A, `Matrícula nueva: ${datos['Atleta']} (${nombre})`,
        campos.map((c) => `${c}: ${datos[c] ?? ''}`).join('\n'));
    }
    return responder({ ok: true });
  } catch (err) {
    return responder({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

/**
 * Guarda el comprobante ({ nombre, tipo, datos en base64 }) en la carpeta de la sede, adentro de
 * CARPETA, y devuelve el enlace. Si algo falla, la matrícula igual se anota (con el error).
 */
function guardarComprobante(c, sede) {
  try {
    const raiz = carpeta(DriveApp.getRootFolder(), CARPETA);
    const destino = carpeta(raiz, sede);
    const blob = Utilities.newBlob(Utilities.base64Decode(c.datos), c.tipo || 'application/octet-stream', String(c.nombre || 'comprobante').slice(0, 120));
    return destino.createFile(blob).getUrl();
  } catch (err) {
    return 'No se pudo guardar: ' + err;
  }
}

function carpeta(padre, nombre) {
  const it = padre.getFoldersByName(nombre);
  return it.hasNext() ? it.next() : padre.createFolder(nombre);
}

/** Para probar que está publicado: al abrir la dirección en el navegador dice "listo". */
function doGet() {
  return responder({ ok: true, mensaje: 'Matrícula Meraki: listo' });
}

/**
 * Lo que escribe la gente se guarda como texto: las cédulas y teléfonos no pierden los ceros ni se
 * vuelven números raros, y nada que empiece con = + - @ se toma como fórmula.
 */
function limpiar(v) {
  if (v == null) return '';
  if (typeof v !== 'string') return v;
  const s = v.slice(0, 2000);
  return /^[=+\-@]/.test(s) || /^\d[\d\s-]*$/.test(s) ? `'${s}` : s;
}

function responder(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
