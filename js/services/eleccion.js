import { getModalidad, getSede } from './grupos.js';

// La modalidad que la persona escogió ("¡Me quedo con…!"). Se guarda en este navegador para que el
// resto del recorrido (sede → horarios → matrícula) ya sepa cuál le interesa.
const CLAVE = 'meraki-modalidad';
const CLAVE_SEDE = 'meraki-sede';

export function guardarModalidad(id) {
  if (!getModalidad(id)) return;
  try { localStorage.setItem(CLAVE, id); } catch { /* sin almacenamiento */ }
}

/** Id de la modalidad escogida, o null si todavía no escoge (o si ya no existe). */
export function modalidadElegida() {
  try {
    const id = localStorage.getItem(CLAVE);
    return getModalidad(id) ? id : null;
  } catch { return null; }
}

/** La sede que escogió en esta visita (para el botón de Menú de arriba: aparece hasta que escoge sede). */
export function guardarSede(id) {
  if (!getSede(id)) return;
  try { sessionStorage.setItem(CLAVE_SEDE, id); } catch { /* sin almacenamiento */ }
}
export function sedeElegida() {
  try {
    const id = sessionStorage.getItem(CLAVE_SEDE);
    return getSede(id) ? id : null;
  } catch { return null; }
}
