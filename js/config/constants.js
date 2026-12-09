/** Costo único de matrícula (en colones, sin I.V.A.). */
export const MATRICULA = 12000;

/**
 * Dirección de la aplicación web de Google Apps Script que anota cada matrícula en la hoja de cálculo
 * de Drive (ver apps-script/LEEME.md). Mientras esté vacía, las matrículas solo quedan en este navegador.
 */
export const HOJA_URL = '';

/** Clave de localStorage donde se guardan las matrículas de prueba (v3: grupos reales 2026). */
export const STORAGE_KEY = 'meraki-matriculas-demo-v3';

/**
 * Pasos posibles del asistente de matrícula, en orden (icono: el dibujito de su bolita en la barra de pasos). Sede y modalidad se saltan si ya vienen escogidas;
 * Edad y Grupo, si ya viene el grupo (desde Horarios); Grupal solo sale en Competitiva.
 */
export const PASOS = [
  { id: 'sede', label: 'Sede', icono: 'pin' },
  { id: 'modalidad', label: 'Modalidad', icono: 'aparatos' },
  { id: 'edad', label: 'Edad', icono: 'sonrisa' },
  { id: 'grupo', label: 'Grupo', icono: 'calendario' },
  { id: 'correo', label: 'Correo', icono: 'correo' },
  { id: 'reglamento', label: 'Reglamento', icono: 'libro' },
  { id: 'responsable', label: 'Encargado', icono: 'persona' },
  { id: 'grupal', label: 'Grupal', icono: 'usuarios' },
  { id: 'su-grupo', label: 'Su grupo', icono: 'reloj' },
  { id: 'atleta', label: 'Atleta', icono: 'estrella' },
  { id: 'familia', label: 'Familia', icono: 'casa' },
  { id: 'fotos', label: 'Fotos', icono: 'camara' },
  { id: 'pago', label: 'Pago', icono: 'plata' },
];

/** Máximo de familiares por atleta (mamá, papá y encargado). */
export const MAX_FAMILIA = 3;

/** Los datos para pagar (de la imagen «Datos para pagos» de la academia). */
export const PAGO = {
  sinpe: '7279-6033',
  titular: 'Joseline Esquivel Quesada',
  banco: 'Banco Nacional',
  cuenta: '200-02-020-0385-01',
  iban: 'CR58015102020010385868',
  cedula: '207440213',
};

/** Tamaño máximo del comprobante (las fotos se achican solas antes de mandarlas). */
export const MAX_COMPROBANTE_MB = 5;
