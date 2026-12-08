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

// La edad (la menor del rango que tocó) y el día que escogió en esta visita. null = todas / cualquiera.
const CLAVE_EDAD = 'meraki-edad';
const CLAVE_DIA = 'meraki-dia';
const leer = (k) => { try { return sessionStorage.getItem(k); } catch { return null; } };
const escribir = (k, v) => {
  try { if (v == null || v === '') sessionStorage.removeItem(k); else sessionStorage.setItem(k, String(v)); } catch { /* sin almacenamiento */ }
};
export const guardarEdad = (n) => escribir(CLAVE_EDAD, n);
export const edadElegida = () => { const v = leer(CLAVE_EDAD); return v == null || v === '' ? null : Number(v); };
export const guardarDia = (d) => escribir(CLAVE_DIA, d);
export const diaElegido = () => leer(CLAVE_DIA) || null;
