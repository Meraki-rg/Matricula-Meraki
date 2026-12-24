/*
 * MATRÍCULA WEB → EXCEL DE LA ACADEMIA (Google Apps Script)
 *
 * Cada 5 minutos pregunta si hay matrículas nuevas y agrega una fila por atleta: las de San Ramón a un Excel
 * y las de Naranjo a otro, con las mismas columnas del formulario viejo. Nunca cambia ni borra filas.
 *
 *   Los Excel son de la academia: se crean en blanco en su Drive, dentro de la carpeta del año, con «San Ramón» y
 *   «Naranjo» en el nombre. La cuenta que corre esto solo necesita ser editora de la carpeta y lectora de los viejos.
 *
 *   1. Pegue los 3 enlaces de aquí abajo y guarde.
 *   2. Ejecute  prepararExcels  (una vez): les pone el formato de los viejos y muestra la HUELLA.
 *   3. Con la huella anotada en Supabase, ejecute  encender.
 *   Para pausarlo: apagar. Para volver: encender (se pone al día con lo que entró en la pausa).
 */

const CARPETA = '';          // el enlace de la carpeta del año nuevo (2027)
const VIEJO_SAN_RAMON = '';  // el enlace del Excel anterior de San Ramón (solo se copia su formato)
const VIEJO_NARANJO = '';    // el enlace del Excel anterior de Naranjo

const SUPABASE = 'https://tedcfcvmqprtlqmxeuzq.supabase.co';
const LLAVE_PUBLICA = 'sb_publishable_TfXdGQjL7Zg2ETWIXrWdLg_z1IBYuS_'; // la misma de la página: no es secreta
const COLUMNA_ID = 'ID matrícula web'; // va escondida, al final: evita que una matrícula salga dos veces

const SEDES = {
  'san-ramon': { nombre: 'San Ramón', viejo: VIEJO_SAN_RAMON },
  naranjo: { nombre: 'Naranjo', viejo: VIEJO_NARANJO },
};

// Como se lee cada grupo en el Excel (de Matricula-Meraki/js/data/grupos.js). Con * los que asigna la
// entrenadora. Si un grupo no está aquí, sale con su nombre y sus días.
const GRUPOS = {
  'nar-bg-1': 'Baby gimnasia 1 (3-5 años)', 'nar-bg-2': 'Baby gimnasia 2 (3-5 años)',
  'nar-r1': 'Recreativo 1 (6-9 años)', 'nar-r2': 'Recreativo 2 (10-15 años)',
  'nar-r3': 'Recreativo 3 (6-9 años)', 'nar-r4': 'Recreativo 4 (10-15 años)',
  'nar-pn': 'Pre Nivel (6-7 años)', 'nar-n1': 'Nivel 1 (8-15 años)',
  'nar-n2': 'Nivel 2 *', 'nar-n3-4': 'Nivel 3 y 4 *', 'nar-n5-8': 'Nivel 5 a 8 *',
  'sr-bg-1': 'Baby gimnasia 1 (3-4 años)', 'sr-bg-2': 'Baby gimnasia 2 (3-4 años)',
  'sr-r1': 'Recreativo 1 (5-8 años)', 'sr-r2': 'Recreativo 2 (9-15 años)',
  'sr-r3': 'Recreativo 3 (5-8 años)', 'sr-r4': 'Recreativo 4 (9-15 años)',
  'sr-pn': 'Pre Nivel (6-7 años)', 'sr-n1': 'Nivel 1 (8+ años)',
  'sr-n2-3': 'Nivel 2 y 3 *', 'sr-n4': 'Nivel 4 o más *',
};

const COMPROMISOS = [
  'Tengo claras las fechas estipuladas para el pago de la mensualidad.',
  'Me queda claro que los días feriados no hay clase, y las fechas de salida y entrada de vacaciones.',
  'Soy consciente de cómo debe ir la atleta a sus clases y qué debe llevar.',
  'Me comprometo a llevar a la atleta a tiempo y sin falta a sus entrenamientos.',
  'Leí y comprendí el Reglamento Meraki 2027, que incluye las normas de ética y convivencia, y soy consciente de que si lo incumplimos no podremos asistir más a la academia.',
].join(', ');

const WHATSAPP = { 'Mamá': 'Madre', 'Papá': 'Padre', 'Encargado(a)': 'Encargado' };

// ── las columnas: cómo se reconoce cada una por su título, y qué lleva ─────────────────────────
const dato = (k) => (m) => m.datos[k];
const COLUMNAS = [
  { titulo: 'Marca temporal', es: /^marcatemporal/, valor: (m) => fechaHoraCR(m.creada_en), formato: 'd/m/yyyy h:mm:ss' },
  { titulo: 'Dirección de correo electrónico', es: /^direcciondecorreo/, valor: (m) => m.datos.Correo || m.correo },
  { titulo: 'He leído y comprendido el reglamento…', es: /^heleido/, valor: (m) => (m.datos['Acepta el reglamento'] === 'Sí' ? COMPROMISOS : '') },
  { titulo: 'Persona que completa el formulario', es: /^nombrecompletoynumerodecedula/, valor: (m) => [m.datos['Llena la matrícula'], m.datos['Cédula de quien llena']].filter(Boolean).join(' ') },
  { titulo: 'Modalidad', es: /^modalidad$/, valor: dato('Modalidad') },
  { titulo: 'Grupo en que desea matricular', es: /^grupoenque/, valor: grupo },
  { titulo: 'Modalidad grupal', es: /^siescogieron/, valor: (m) => (m.modalidad === 'competitiva' ? m.datos['Modalidad grupal'] : 'NO APLICA') },
  { titulo: 'Nombre completo', es: /^nombrecompleto(sololaletra.*)?$/, valor: (m) => m.datos.Atleta || m.atleta },
  { titulo: 'Fecha de nacimiento', es: /^fechadenacimiento/, valor: (m) => fecha(m.datos['Fecha de nacimiento']), formato: 'd/m/yyyy' },
  { titulo: 'Número de cédula', es: /^numerodecedula(singuiones)?$/, valor: (m) => String(m.datos['Cédula'] || '').replace(/[\s-]/g, '') },
  { titulo: 'Enfermedad o condición', es: /^padece/, valor: dato('Enfermedad o condición') },
  { titulo: 'Lesiones', es: /^hasufrido/, valor: dato('Lesiones o quebraduras') },
  { titulo: 'Nombre de la madre', es: /^nombredelamadre/, valor: dato('Mamá') },
  { titulo: 'Teléfono de la madre', es: /^numerodetelefonomadre/, valor: dato('Teléfono mamá') },
  { titulo: 'Nombre del padre', es: /^nombredelpadre/, valor: dato('Papá') },
  { titulo: 'Teléfono del padre', es: /^numerodetelefonopadre/, valor: dato('Teléfono papá') },
  { titulo: 'Nombre de encargado', es: /^nombredeencargado/, valor: dato('Encargado(a)') },
  { titulo: 'Parentesco', es: /^parentesco/, valor: dato('Parentesco') },
  { titulo: 'Teléfono del encargado', es: /^numerodetelefonoencargado/, valor: dato('Teléfono encargado(a)') },
  { titulo: 'Chat de WhatsApp', es: /^indicarcual/, valor: whatsapp },
  { titulo: 'Columna 20 (permiso de fotos)', es: /^columna\d+$/, valor: fotos },
  // lo que pregunta la matrícula nueva y el formulario viejo no: va al final, para no mover las de siempre
  { titulo: 'Nacionalidad', es: /^nacionalidad/, valor: dato('Nacionalidad'), nueva: true },
  { titulo: 'Tipo de documento', es: /^tipodedocumento/, valor: dato('Tipo de documento'), nueva: true },
  { titulo: 'Dirección', es: /^direccion(distrito.*)?$/, valor: dato('Dirección'), nueva: true },
  { titulo: 'Tipo de sangre', es: /^tipodesangre/, valor: dato('Tipo de sangre'), nueva: true },
  { titulo: 'Mano predominante', es: /^(manopredominante|lateralidad)/, valor: dato('Mano predominante'), nueva: true },
  { titulo: 'Centro educativo', es: /^centroeducativo/, valor: dato('Centro educativo'), nueva: true },
];

function grupo(m) {
  const nombre = GRUPOS[m.grupo] || m.datos.Grupo || m.grupo;
  const dias = m.datos['Días'];
  return nombre.endsWith('*') || !dias ? nombre : `${nombre} / ${dias}`;
}
/** "Mamá: Ana (8888-8888); Papá: Luis (7777-7777)" → "Madre, Padre" */
function whatsapp(m) {
  return String(m.datos['Grupo de WhatsApp'] || '').split(';').map((p) => p.split(':')[0].trim()).filter(Boolean)
    .map((w) => WHATSAPP[w] || w).join(', ');
}
function fotos(m) {
  const f = String(m.datos['Autoriza fotos'] || '');
  return /^s[ií]/i.test(f) ? 'Si doy consentimiento.' : /^no/i.test(f) ? 'No doy consentimiento.' : f;
}

// Las fechas van como el número que usa la hoja (días desde el 30/12/1899): así no las corre la zona horaria
const DIA = 86400000;
const CERO = Date.UTC(1899, 11, 30);
function fechaHoraCR(iso) {
  return Math.floor((new Date(iso).getTime() - 6 * 3600000 - CERO) / 1000) / 86400; // Costa Rica: siempre UTC−6
}
function fecha(v) {
  const r = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(v || ''));
  return r ? (Date.UTC(+r[1], +r[2] - 1, +r[3]) - CERO) / DIA : v;
}

const limpio = (t) => String(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
/** Todo texto va con ' adelante (no se ve): la hoja no lo toma como fórmula ni le quita ceros a las cédulas. */
const celda = (v) => (typeof v === 'number' ? v : v == null || v === '' ? '' : `'${v}`);

/** En qué columna (desde 0) está cada cosa. Si falta una, avisa en vez de poner datos donde no van. */
function ubicar(titulos, conNuevas) {
  const limpios = titulos.map(limpio);
  const donde = COLUMNAS.map((c) => limpios.findIndex((t) => c.es.test(t)));
  const faltan = COLUMNAS.filter((c, i) => donde[i] < 0 && (conNuevas || !c.nueva)).map((c) => c.titulo);
  if (faltan.length) throw new Error(`No encontré estas columnas: ${faltan.join(', ')}. ¿Les cambiaron el título?`);
  return donde;
}

const titulosDe = (hoja) => hoja.getRange(1, 1, 1, hoja.getLastColumn()).getValues()[0];

// ── 1. ponerles el formato a los dos Excel ─────────────────────────────────────────────────────
function prepararExcels() {
  if (!CARPETA || !VIEJO_SAN_RAMON || !VIEJO_NARANJO) throw new Error('Falta pegar los enlaces de arriba (la carpeta y los dos Excel viejos).');
  const props = PropertiesService.getScriptProperties();
  const id = /folders\/([\w-]+)/.exec(CARPETA);
  if (!id) throw new Error('El enlace de la carpeta no parece de una carpeta de Drive.');
  const carpeta = DriveApp.getFolderById(id[1]);
  Object.keys(SEDES).forEach((sede) => {
    const { nombre, viejo } = SEDES[sede];
    if (props.getProperty(`excel-${sede}`)) return console.log(`${nombre}: ya estaba listo.`);
    const archivo = buscarExcel(carpeta, nombre);
    const libro = SpreadsheetApp.openById(archivo.getId());
    ponerFormato(libro, nombre, viejo);
    props.setProperty(`excel-${sede}`, archivo.getId());
    const duena = archivo.getOwner();
    console.log(`${nombre}: listo. De: ${duena ? duena.getEmail() : '(no se ve)'} · ${libro.getUrl()}`);
  });
  if (!props.getProperty('clave')) props.setProperty('clave', Utilities.getUuid() + Utilities.getUuid());
  console.log(`HUELLA (esta sí se puede compartir): ${huella(props.getProperty('clave'))}`);
}

/** La hoja de cálculo de la carpeta que tiene la sede en el nombre. Después ya se le puede cambiar el nombre. */
function buscarExcel(carpeta, nombre) {
  const archivos = carpeta.getFilesByType(MimeType.GOOGLE_SHEETS);
  const suyos = [];
  while (archivos.hasNext()) {
    const a = archivos.next();
    if (limpio(a.getName()).includes(limpio(nombre))) suyos.push(a);
  }
  if (suyos.length !== 1) throw new Error(`En la carpeta hay ${suyos.length} hojas de cálculo con «${nombre}» en el nombre: tiene que haber una sola.`);
  return suyos[0];
}

/** Copia la pestaña del formulario viejo y le quita las respuestas. El Excel viejo solo se lee. */
function ponerFormato(libro, nombre, viejo) {
  const enBlanco = libro.getSheets();
  if (enBlanco.some((h) => h.getLastRow() > 0)) throw new Error(`«${libro.getName()}» ya tiene algo escrito: para no borrarle nada, tiene que estar en blanco.`);
  const origen = SpreadsheetApp.openByUrl(viejo);
  const gid = (/[#&?]gid=(\d+)/.exec(viejo) || [])[1];
  const hojas = origen.getSheets().filter((h) => h.getLastColumn() > 0 && limpio(titulosDe(h)[0]) === 'marcatemporal');
  const modelo = hojas.find((h) => String(h.getSheetId()) === gid) || (hojas.length === 1 ? hojas[0] : null);
  if (!modelo) throw new Error(`En el Excel viejo de ${nombre} hay ${hojas.length} pestañas del formulario: abra la correcta y copie el enlace desde ahí.`);
  ubicar(titulosDe(modelo), false); // que de verdad sea la del formulario, antes de copiar nada

  const hoja = modelo.copyTo(libro);
  try {
    if (hoja.getFilter()) hoja.getFilter().remove();
    if (hoja.getMaxRows() > 2) hoja.deleteRows(3, hoja.getMaxRows() - 2);
    if (hoja.getMaxRows() < 2) hoja.insertRowAfter(1);
    hoja.showRows(2);
    hoja.getRange(2, 1, 1, hoja.getMaxColumns()).clearContent().clearNote().setBackground(null).setFontColor(null).setFontLine('none');

    const titulos = titulosDe(hoja).map(limpio);
    const nuevas = COLUMNAS.filter((c) => c.nueva && !titulos.some((t) => c.es.test(t))).map((c) => c.titulo).concat(COLUMNA_ID);
    const ultima = hoja.getLastColumn();
    const hacenFalta = ultima + nuevas.length - hoja.getMaxColumns();
    if (hacenFalta > 0) hoja.insertColumnsAfter(hoja.getMaxColumns(), hacenFalta);
    const destino = hoja.getRange(1, ultima + 1, 1, nuevas.length);
    hoja.getRange(1, ultima).copyTo(destino, { formatOnly: true });
    destino.setValues([nuevas]);
    hoja.hideColumns(ultima + nuevas.length);
    ubicar(titulosDe(hoja), true);
    hoja.showSheet();
  } catch (e) {
    libro.deleteSheet(hoja); // vuelve a quedar en blanco, con las respuestas viejas fuera
    throw e;
  }
  libro.setSpreadsheetTimeZone('America/Costa_Rica');
  enBlanco.forEach((h) => libro.deleteSheet(h));
  hoja.setName(modelo.getName());
}

function huella(clave) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, clave, Utilities.Charset.UTF_8)
    .map((b) => (b & 255).toString(16).padStart(2, '0')).join('');
}

// ── 2. encender y apagar ───────────────────────────────────────────────────────────────────────
function encender() {
  const props = PropertiesService.getScriptProperties();
  // la primera vez arranca desde hoy: las de prueba que ya estaban no se pasan
  const desde = props.getProperty('desde') || new Date().toISOString();
  pedir(desde); // si la clave no sirve, avisa aquí
  props.setProperty('desde', desde);
  apagar();
  ScriptApp.newTrigger('revisar').timeBased().everyMinutes(5).create();
  revisar();
  console.log('Encendido: las matrículas nuevas caen solas cada 5 minutos.');
}

function apagar() {
  ScriptApp.getProjectTriggers().filter((t) => t.getHandlerFunction() === 'revisar').forEach((t) => ScriptApp.deleteTrigger(t));
}

// ── 3. lo que corre cada 5 minutos ─────────────────────────────────────────────────────────────
function revisar() {
  const turno = LockService.getScriptLock();
  if (!turno.tryLock(1000)) return; // la vuelta anterior todavía no termina
  try {
    const props = PropertiesService.getScriptProperties();
    const { ahora, matriculas } = pedir(props.getProperty('desde'));
    const otras = matriculas.filter((m) => !SEDES[m.sede]);
    if (otras.length) throw new Error(`Hay matrículas de una sede sin Excel: ${otras.map((m) => m.sede).join(', ')}`);
    Object.keys(SEDES).forEach((sede) => {
      const suyas = matriculas.filter((m) => m.sede === sede);
      if (suyas.length) agregar(props.getProperty(`excel-${sede}`), suyas);
    });
    // solo si todo se escribió. Con 2 minutos de más, por si una estaba entrando justo en ese momento
    props.setProperty('desde', new Date(new Date(ahora).getTime() - 120000).toISOString());
  } finally {
    turno.releaseLock();
  }
}

function pedir(desde) {
  const r = UrlFetchApp.fetch(`${SUPABASE}/rest/v1/rpc/matriculas_para_excel`, {
    method: 'post', contentType: 'application/json', headers: { apikey: LLAVE_PUBLICA }, muteHttpExceptions: true,
    payload: JSON.stringify({ p_clave: PropertiesService.getScriptProperties().getProperty('clave'), p_desde: desde }),
  });
  if (r.getResponseCode() !== 200) throw new Error(`Supabase no respondió bien (${r.getResponseCode()}): ${r.getContentText().slice(0, 200)}`);
  return JSON.parse(r.getContentText());
}

function agregar(idExcel, matriculas) {
  const libro = SpreadsheetApp.openById(idExcel);
  const hoja = libro.getSheets().find((h) => h.getLastColumn() > 0 && titulosDe(h).includes(COLUMNA_ID));
  if (!hoja) throw new Error(`No encontré la columna «${COLUMNA_ID}» en ${libro.getName()}.`);
  const titulos = titulosDe(hoja);
  const donde = ubicar(titulos, true);
  const colId = titulos.indexOf(COLUMNA_ID);
  const filas = hoja.getRange(1, 1, hoja.getMaxRows(), titulos.length).getValues();
  const yaEstan = new Set(filas.map((f) => String(f[colId])));
  const nuevas = matriculas.filter((m) => !yaEstan.has(m.id));
  if (!nuevas.length) return;

  // debajo de la última fila escrita (las casillas sin marcar no cuentan)
  let ultima = filas.length;
  while (ultima > 1 && filas[ultima - 1].every((v) => v === '' || v === false)) ultima -= 1;
  const faltan = ultima + nuevas.length - hoja.getMaxRows();
  if (faltan > 0) hoja.insertRowsAfter(hoja.getMaxRows(), faltan);

  // columna por columna, para no tocar las que ellas hayan agregado (por ejemplo, «Pagó»)
  const escribir = (col, valores, formato) => {
    const rango = hoja.getRange(ultima + 1, col + 1, nuevas.length, 1);
    if (formato) rango.setNumberFormat(formato);
    rango.setValues(valores.map((v) => [v]));
  };
  COLUMNAS.forEach((c, i) => escribir(donde[i], nuevas.map((m) => celda(c.valor(m))), c.formato));
  escribir(colId, nuevas.map((m) => m.id));
  SpreadsheetApp.flush();
}
