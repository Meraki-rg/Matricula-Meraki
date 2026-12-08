/** Costo único de matrícula (en colones, sin I.V.A.). */
export const MATRICULA = 12000;

/**
 * Dirección de la aplicación web de Google Apps Script que anota cada matrícula en la hoja de cálculo
 * de Drive (ver apps-script/LEEME.md). Mientras esté vacía, las matrículas solo quedan en este navegador.
 */
export const HOJA_URL = '';

/** Clave de localStorage donde se guardan las matrículas de prueba (v3: grupos reales 2026). */
export const STORAGE_KEY = 'meraki-matriculas-demo-v3';

/** Pasos posibles del asistente de matrícula, en orden. Sede y modalidad se saltan si ya vienen escogidas. */
export const PASOS = [
  { id: 'sede', label: 'Sede' },
  { id: 'modalidad', label: 'Modalidad' },
  { id: 'edad', label: 'Edad' },
  { id: 'grupo', label: 'Grupo' },
  { id: 'atleta', label: 'Atleta' },
  { id: 'familia', label: 'Familia' },
  { id: 'reglamento', label: 'Reglamento' },
  { id: 'confirmar', label: 'Confirmar' },
];
