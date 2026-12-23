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

// Competitiva: si la atleta es nueva ('nueva') o ya entrena con Meraki ('nivel'). null = no se sabe.
const CLAVE_TIPO = 'meraki-tipo-atleta';
export const guardarTipo = (t) => escribir(CLAVE_TIPO, ['nueva', 'nivel'].includes(t) ? t : null);
export const tipoAtleta = () => { const v = leer(CLAVE_TIPO); return ['nueva', 'nivel'].includes(v) ? v : null; };

// Los días que escogió para un grupo de "uno o ambos días" (competitiva), para llevarlos a la matrícula.
const CLAVE_DIAS = 'meraki-dias-grupo';
export function diasDeGrupo(grupo) {
  try { return JSON.parse(sessionStorage.getItem(CLAVE_DIAS) || '{}')[grupo] ?? null; } catch { return null; }
}
export function guardarDiasDeGrupo(grupo, dias) {
  try {
    const todo = JSON.parse(sessionStorage.getItem(CLAVE_DIAS) || '{}');
    todo[grupo] = dias;
    sessionStorage.setItem(CLAVE_DIAS, JSON.stringify(todo));
  } catch { /* sin almacenamiento */ }
}

/**
 * ¿Entró por «Es mi primera vez»? (el camino 'nuevo' que guarda components.js). En Competitiva no se le
 * pregunta si ya entrena: si es su primera vez en Meraki es nueva (no puede ir a los niveles más altos).
 */
export const esPrimeraVez = () => leer('meraki-camino') === 'nuevo';

/*
 * El recorrido al escoger una modalidad en una sede (venga de Sedes o de la hoja de la modalidad):
 * Competitiva pregunta primero si es nueva o ya entrena (y las nuevas, la edad), salvo la primera vez,
 * que va directo a la edad; Recreativa pregunta la edad. elegir: además deja guardada esa modalidad al llegar.
 */
export const enlaceRecorrido = (sede, modalidad, elegir = false) =>
  `#sede/${sede}/${modalidad === 'competitiva' && !esPrimeraVez() ? 'nivel' : 'edad'}?modalidad=${modalidad}${elegir ? '&elegir=1' : ''}`;
