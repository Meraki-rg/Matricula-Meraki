/** Costo único de matrícula (en colones, sin I.V.A.). */
export const MATRICULA = 12000;

/** Clave de localStorage donde se guardan las matrículas de prueba (v3: grupos reales 2026). */
export const STORAGE_KEY = 'meraki-matriculas-demo-v3';

/** Pasos posibles del asistente de matrícula, en orden. Sede y modalidad se saltan si ya vienen escogidas. */
export const PASOS = [
  { id: 'sede', label: 'Sede' },
  { id: 'modalidad', label: 'Modalidad' },
  { id: 'edad', label: 'Edad' },
  { id: 'grupo', label: 'Grupo' },
  { id: 'datos', label: 'Datos' },
  { id: 'confirmar', label: 'Confirmar' },
];
