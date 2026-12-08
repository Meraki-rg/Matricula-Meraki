import { getModalidad } from './grupos.js';

// La modalidad que la persona escogió ("¡Me quedo con…!"). Se guarda en este navegador para que el
// resto del recorrido (sede → horarios → matrícula) ya sepa cuál le interesa.
const CLAVE = 'meraki-modalidad';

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
